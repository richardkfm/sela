#!/bin/sh
set -eu
# Phase C4 (docs/product/roadmap-agripv-restore.md; decision-memo-restore.md R1–R3,
# R7, decided 2026-12-10; built on the owner's instruction of 2026-12-14): the
# Brandenburg sources the restore options read for their facts and for the
# Waldumbau rule, cut to the region, staged for 20e_sample_restore_context.sql.
#
#   lfu-bb-moor-bfap     Moor_bfap_fl — LfU peat soils with their assessed functions;
#                        INAT (Naturnähe) and ICPL (C-Speicher), classes 1–5, -999
#                        Ausfallwert. Reprojected from EPSG:25833 (with height) to 25832.
#                        The point layer and the two unassessed layers are not read.
#   lfb-bb-waldflaechen  ifgk_wld_25833.gml — LFB forest areas (Wald nach § 2 LWaldG and
#                        sonstige Betriebsflächen, not separated in the file), to 25832.
#   lbgr-bb-erosion      the two WCS coverages as fetched (10 m samples, EPSG:25833),
#                        loaded as rasters in their own CRS: 20e transforms each cell
#                        to 25833 instead of resampling the classes a second time.
#
# A source whose files are missing is skipped with a note (exit 0): the facts it
# would give are then absent, and Waldumbau reads "nicht geprüft".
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

count() { psql "$DATABASE_URL" -tA -c "SELECT count(*) FROM staging.$1"; }

ARCHIVE="$DATA_DIR/lfu-bb-moor-bfap/moor_bfap.zip"
if [ -f "$ARCHIVE" ]; then
  member=$(unzip -Z1 "$ARCHIVE" | grep -i '\(^\|/\)Moor_bfap_fl\.shp$' | head -1)
  stem="${member%.shp}"
  unzip -o -q -j "$ARCHIVE" "$stem.*" -d "$WORKDIR"
  # The archive's .sbn/.sbx index is not needed and is dropped like 18c's.
  rm -f "$WORKDIR"/*.sbn "$WORKDIR"/*.sbx
  # shellcheck disable=SC2086 # EXTENT is four numbers on purpose
  ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$WORKDIR/$(basename "$member")" \
    -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -lco PRECISION=NO -overwrite -nln moor_bfap \
    -s_srs EPSG:25833 -t_srs EPSG:25832 -dim XY -nlt MULTIPOLYGON -makevalid \
    -spat_srs EPSG:25832 -spat $EXTENT -select "INAT,ICPL"
  rm -f "$WORKDIR"/*
  echo "  staged moor_bfap: $(count moor_bfap)"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.moor_bfap"
  echo "Missing $ARCHIVE — skipping the Moorböden mit besonderer Funktionsausprägung (no peat facts)." >&2
fi

FILE="$DATA_DIR/lfb-bb-waldflaechen/ifgk_wld_25833.gml"
if [ -f "$FILE" ]; then
  # shellcheck disable=SC2086
  ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$FILE" ExistingLandUseObject \
    -lco SCHEMA=staging -lco GEOMETRY_NAME=geom -lco OVERWRITE=YES -overwrite -nln lfb_wald \
    -s_srs EPSG:25833 -t_srs EPSG:25832 -nlt MULTIPOLYGON -makevalid \
    -spat_srs EPSG:25832 -spat $EXTENT -select gml_id
  echo "  staged lfb_wald: $(count lfb_wald)"
else
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.lfb_wald"
  echo "Missing $FILE — skipping the LFB forest areas (Waldumbau stays 'nicht geprüft')." >&2
fi

psql "$DATABASE_URL" -q -c "CREATE EXTENSION IF NOT EXISTS postgis_raster"
for pair in "so_risklevelswatererosion_rksl erosion_water" "so_risklevelswinderosion erosion_wind"; do
  set -- $pair
  TIF="$DATA_DIR/lbgr-bb-erosion/$1.tif"
  psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.$2"
  if [ -f "$TIF" ]; then
    raster2pgsql -q -c -s 25833 -t 50x50 -I -N -9999 "$TIF" "staging.$2" | psql "$DATABASE_URL" -q
    echo "  staged $2: $(count "$2") tiles"
  else
    echo "Missing $TIF — skipping $2 (no erosion fact)." >&2
  fi
done
