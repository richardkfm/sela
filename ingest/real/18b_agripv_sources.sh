#!/bin/sh
set -eu
# Phase B (docs/product/roadmap-agripv-restore.md; decision memo
# docs/domain/decision-memo-agripv.md, decided 2026-12-10): the Brandenburg
# agricultural sources Agri-PV is read against, cut to the region and
# reprojected to EPSG:25832 (ADR-0002), staged for 20c_sample_agripv.sql and
# 23b_agripv_overlap.sql.
#
#   mleuv-bb-dfbk                 DFBK_FB — Feldblöcke with their category (G3, G6)
#   mleuv-bb-antragsdaten         antrag_land_gem — Teilflächen of the 2026 Agrarantrag; only
#                                 Hauptnutzungsflächen (tf_typ HNF) carry a crop (G4)
#   mluk-bb-gloez2-moor           gloez2_moo_fk — the GLÖZ-2 Moorkulisse (G2)
#   lgb-bb-alkis-bodenschaetzung  AX_Bodenschaetzung from the ALKIS NAS extract, one archive per
#                                 Landkreis (G5); every tile of every archive present is read
#
# A source whose archive is missing is skipped with a note (exit 0), as in
# 18_biotopkataster.sh: Agri-PV then falls back to the PV land-cover class
# (lib/scoring/agripv-rules.ts) and the fact stays "noch nicht eingelesen".
: "${DATABASE_URL:?DATABASE_URL is not set}"
PILOT_REGION="${PILOT_REGION:-uckermark-12073}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
DATA_DIR="${DATA_DIR:-$REPO_ROOT/data/raw}"

WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

EXTENT=$(psql "$DATABASE_URL" -tA -F ' ' -c \
  "SELECT floor(ST_XMin(e)), floor(ST_YMin(e)), ceil(ST_XMax(e)), ceil(ST_YMax(e))
   FROM (SELECT ST_Extent(geom) AS e FROM spatial_unit WHERE pilot_region = '$PILOT_REGION') x")

# $1 archive, $2 shapefile stem inside it, $3 staging table, $4 -select list, $5 optional -where
stage_shapefile() {
  archive="$1"; stem="$2"; table="$3"; fields="$4"; where="${5:-}"
  unzip -o -q "$archive" "$stem.*" -d "$WORKDIR"
  # The DFBK's ESRI spatial index (.sbn/.sbx) points past the features the
  # .shp holds (2026-12-10: ids up to 91 002 for 90 316 features), which stops
  # ogr2ogr's -spat filter. Without it GDAL scans the file; slower, correct.
  rm -f "$WORKDIR/$stem.sbn" "$WORKDIR/$stem.sbx"
  # shellcheck disable=SC2086 # EXTENT is four numbers on purpose
  if [ -n "$where" ]; then
    ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$WORKDIR/$stem.shp" \
      -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -overwrite -nln "$table" \
      -s_srs EPSG:25833 -t_srs EPSG:25832 -nlt MULTIPOLYGON -makevalid \
      -spat_srs EPSG:25832 -spat $EXTENT -select "$fields" -where "$where"
  else
    ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$WORKDIR/$stem.shp" \
      -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -overwrite -nln "$table" \
      -s_srs EPSG:25833 -t_srs EPSG:25832 -nlt MULTIPOLYGON -makevalid \
      -spat_srs EPSG:25832 -spat $EXTENT -select "$fields"
  fi
  rm -f "$WORKDIR/$stem".*
  echo "  staged $table: $(psql "$DATABASE_URL" -tA -c "SELECT count(*) FROM staging.$table")"
}

ARCHIVE="$DATA_DIR/mleuv-bb-dfbk/dfbk.zip"
if [ -f "$ARCHIVE" ]; then
  stage_shapefile "$ARCHIVE" DFBK_FB dfbk_fb "FB_ID,HBN_KAT,FL_BRUTTO,FGUE_JAHR"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.dfbk_fb"
  echo "Missing $ARCHIVE — skipping the Feldblockkataster (Agri-PV keeps the PV land-cover class)." >&2
fi

ARCHIVE="$DATA_DIR/mleuv-bb-antragsdaten/antrag.zip"
if [ -f "$ARCHIVE" ]; then
  # The archive's .cpg says UTF-8, but the .dbf text is Latin-1 throughout
  # (2026-12-10: 418 834 non-ASCII values, none valid UTF-8). SHAPE_ENCODING,
  # read by GDAL from the environment, overrides the .cpg.
  SHAPE_ENCODING=CP1252 stage_shapefile "$ARCHIVE" antrag_land_gem antrag_hnf "code,code_bez,antragjahr,tf_typ" "tf_typ = 'HNF'"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.antrag_hnf"
  echo "Missing $ARCHIVE — skipping the Agrarantrag (crops stay 'noch nicht eingelesen')." >&2
fi

ARCHIVE="$DATA_DIR/mluk-bb-gloez2-moor/gloez2_moor.zip"
if [ -f "$ARCHIVE" ]; then
  stage_shapefile "$ARCHIVE" gloez2_moo_fk gloez2_moor "K_ID"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.gloez2_moor"
  echo "Missing $ARCHIVE — skipping the GLÖZ-2 Moorkulisse (its Prüfhinweis is not given)." >&2
fi

# ALKIS: each Kreis archive holds ~200 gzipped NAS tiles. Only AX_Bodenschaetzung
# is read, through GDAL's NAS driver, straight from the archive. An object on a
# tile edge can appear in two tiles; duplicates are dropped by gml_id below.
ALKIS_DIR="$DATA_DIR/lgb-bb-alkis-bodenschaetzung"
psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.alkis_bodenschaetzung_raw, staging.alkis_bodenschaetzung"
FIRST=1
LOG="$WORKDIR/nas.log"
# A Kreis region reads its own archive only (the manifest's `ags` per file);
# a Land region reads every archive present.
REGION_AGS="${PILOT_REGION##*-}"
case "$REGION_AGS" in
  [0-9][0-9][0-9][0-9][0-9])
    ARCHIVES=$(jq -r --arg a "$REGION_AGS" '.sources["lgb-bb-alkis-bodenschaetzung"].fetch.files[] | select(.ags == $a) | .filename' \
      "$SCRIPT_DIR/../sources.manifest.json") ;;
  *) ARCHIVES=$(cd "$ALKIS_DIR" 2>/dev/null && ls alkis_*.zip 2>/dev/null || true) ;;
esac
for name in $ARCHIVES; do
  archive="$ALKIS_DIR/$name"
  [ -f "$archive" ] || continue
  without=0
  for member in $(unzip -Z1 "$archive" '*.xml.gz'); do
    if [ "$FIRST" = 1 ]; then mode="-overwrite -lco SCHEMA=staging -lco GEOMETRY_NAME=geom"; else mode="-append"; fi
    # A tile with no Bodenschätzung object (built-up or forest land, or a
    # tile that only touches the Kreis) has no AX_Bodenschaetzung layer:
    # that is skipped and counted; any other error stops the run.
    : > "$WORKDIR/tile.err"
    # shellcheck disable=SC2086 # mode and EXTENT are word lists on purpose
    # -sql, not -select: ogr2ogr refuses -select together with -append. No
    # -spat either (GDAL refuses -spat_srs with -sql): the archive is one
    # Landkreis already, and 20c_sample_agripv.sql clips to the cells.
    if ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" -if NAS "/vsigzip//vsizip/$archive/$member" \
      -sql "SELECT gml_id, nutzungsart, ackerzahlOderGruenlandzahl, bodenzahlOderGruenlandgrundzahl FROM AX_Bodenschaetzung" \
      $mode -nln staging.alkis_bodenschaetzung_raw \
      -s_srs EPSG:25833 -t_srs EPSG:25832 -nlt CONVERT_TO_LINEAR -nlt PROMOTE_TO_MULTI -makevalid \
      2>"$WORKDIR/tile.err"; then
      FIRST=0
    elif grep -q "AX_Bodenschaetzung failed, no such table" "$WORKDIR/tile.err"; then
      without=$((without + 1))
    else
      echo "ogr2ogr failed on $member:" >&2; tail -5 "$WORKDIR/tile.err" >&2; exit 1
    fi
    cat "$WORKDIR/tile.err" >> "$LOG"
  done
  echo "  read $(basename "$archive") ($without tile(s) without Bodenschätzung)"
done
if [ "$FIRST" = 0 ]; then
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q <<'SQL'
CREATE TABLE staging.alkis_bodenschaetzung AS
SELECT DISTINCT ON (gml_id) gml_id, nutzungsart,
       ackerzahlodergruenlandzahl AS acker_gruenlandzahl,
       bodenzahlodergruenlandgrundzahl AS boden_gruenlandgrundzahl, geom
FROM staging.alkis_bodenschaetzung_raw
WHERE geom IS NOT NULL
ORDER BY gml_id;
DROP TABLE staging.alkis_bodenschaetzung_raw;
CREATE INDEX ON staging.alkis_bodenschaetzung USING gist (geom);
SQL
  echo "  staged alkis_bodenschaetzung: $(psql "$DATABASE_URL" -tA -c "SELECT count(*) FROM staging.alkis_bodenschaetzung")"
else
  echo "No ALKIS archive in $ALKIS_DIR — skipping the Bodenschätzung (Ackerzahl stays 'noch nicht eingelesen')." >&2
fi
