#!/bin/sh
set -eu
# Phase C2 (docs/domain/decision-memo-restore-options.md, decided 2026-12-14):
# the two LfU floodplain datasets the restore option `floodplain` reads, cut to
# the region and reprojected from EPSG:25833 to EPSG:25832 (ADR-0002), staged
# for 20d_sample_floodplain.sql.
#
#   lfu-bb-uesg        uesg — festgesetzte Überschwemmungsgebiete (§ 100 BbgWG):
#                      FLUSSGEB, ABSATZ, SATZ, STAND (K5–K7)
#   lfu-bb-auenboeden  BOD_auenboeden_alle — only the themes NAT and CPL (QUELLE
#                      'nat' and 'cpl'); NAT stands for the Kulisse (K5), the
#                      classes are shown as facts (W5). GES and KF are not read.
#
# A source whose archive is missing is skipped with a note (exit 0): the option
# then reads "nicht geprüft" for want of the input, never "trifft nicht zu".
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

# $1 archive, $2 path of the .shp inside it, $3 staging table, $4 -select list, $5 optional -where
stage_shapefile() {
  archive="$1"; member="$2"; table="$3"; fields="$4"; where="${5:-}"
  stem="${member%.shp}"
  unzip -o -q -j "$archive" "$stem.*" -d "$WORKDIR"
  shp="$WORKDIR/$(basename "$member")"
  rm -f "$WORKDIR/$(basename "$stem").sbn" "$WORKDIR/$(basename "$stem").sbx"
  # -dim XY: uesg carries a height component (EPSG:25833 + height). -lco
  # PRECISION=NO: SHAPE_AREA overflows a numeric(…) column otherwise.
  # shellcheck disable=SC2086 # EXTENT is four numbers on purpose
  if [ -n "$where" ]; then
    ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$shp" \
      -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -lco PRECISION=NO -overwrite -nln "$table" \
      -s_srs EPSG:25833 -t_srs EPSG:25832 -dim XY -nlt MULTIPOLYGON -makevalid \
      -spat_srs EPSG:25832 -spat $EXTENT -select "$fields" -where "$where"
  else
    ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$shp" \
      -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -lco PRECISION=NO -overwrite -nln "$table" \
      -s_srs EPSG:25833 -t_srs EPSG:25832 -dim XY -nlt MULTIPOLYGON -makevalid \
      -spat_srs EPSG:25832 -spat $EXTENT -select "$fields"
  fi
  rm -f "$WORKDIR"/*
  echo "  staged $table: $(psql "$DATABASE_URL" -tA -c "SELECT count(*) FROM staging.$table")"
}

# The shapefile's path inside an archive, found by its name (the archives keep
# it in a subdirectory whose name is not documented as stable).
member_of() {
  unzip -Z1 "$1" | grep -i "/\?$2\.shp\$" | head -1
}

ARCHIVE="$DATA_DIR/lfu-bb-uesg/uesg.zip"
if [ -f "$ARCHIVE" ]; then
  stage_shapefile "$ARCHIVE" "$(member_of "$ARCHIVE" uesg)" uesg "FLUSSGEB,ABSATZ,SATZ,STAND"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.uesg"
  echo "Missing $ARCHIVE — skipping the Überschwemmungsgebiete (the floodplain option stays 'nicht geprüft')." >&2
fi

ARCHIVE="$DATA_DIR/lfu-bb-auenboeden/auenboeden.zip"
if [ -f "$ARCHIVE" ]; then
  stage_shapefile "$ARCHIVE" "$(member_of "$ARCHIVE" BOD_auenboeden_alle)" auenboeden "QUELLE,NAT,CPL" \
    "QUELLE IN ('nat', 'cpl')"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.auenboeden"
  echo "Missing $ARCHIVE — skipping the Böden in der Aue (the floodplain option stays 'nicht geprüft')." >&2
fi
