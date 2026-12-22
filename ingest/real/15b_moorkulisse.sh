#!/bin/sh
set -eu
# Thünen-Institut, Aktualisierte Kulisse organischer Böden in Deutschland (2023,
# CC BY 4.0; docs/data/sources.md §2.19) into staging.peat_soil: Sachsen's peat
# map (docs/domain/decision-memo-sachsen-nature.md S1). The file covers Germany
# in EPSG:25832; only the polygons of the region's Land inside its extent are
# read. code is the publisher's KAT_KURZ; 20a_sample_peat.sql says which classes
# count as peat. The map has no carbon stock (S4).
: "${DATABASE_URL:?DATABASE_URL is not set}"
PILOT_REGION="${REGION:-${PILOT_REGION:-sachsen-14}}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
RAW="${DATA_DIR:-$SCRIPT_DIR/../../data/raw}/thuenen-kulisse-orgboeden"
SHP="/vsizip/$RAW/Thuenen_Kulisse_OrgBoeden_v1.zip/Thuenen_Kulisse_OrgBoeden_v1/thuenen_kulisse_orgboeden_v1.shp"

# The publisher's Land key (field BL), by AGS prefix.
case "$(printf '%s' "${PILOT_REGION##*-}" | cut -c1-2)" in
  14) BL=sn ;;
  *) echo "15b_moorkulisse.sh: the Thünen map is adopted for Sachsen only (S1), not for '$PILOT_REGION'." >&2; exit 1 ;;
esac

EXTENT=$(psql "$DATABASE_URL" -tA -F' ' -c "SELECT ST_XMin(e), ST_YMin(e), ST_XMax(e), ST_YMax(e)
  FROM (SELECT ST_Extent(geom) AS e FROM staging.pilot_boundary WHERE pilot_region = '$PILOT_REGION') b")

psql "$DATABASE_URL" -q -c "DROP TABLE IF EXISTS staging.peat_soil"
# shellcheck disable=SC2086 # EXTENT is four numbers
ogr2ogr -f PostgreSQL "PG:$DATABASE_URL" "$SHP" \
  -lco GEOMETRY_NAME=geom -nln staging.peat_soil -nlt PROMOTE_TO_MULTI -a_srs EPSG:25832 -spat $EXTENT \
  -sql "SELECT KAT_KURZ AS code, KAT_LANG AS label FROM thuenen_kulisse_orgboeden_v1 WHERE BL = '$BL'"
psql "$DATABASE_URL" -q -c "
  UPDATE staging.peat_soil SET geom = ST_Multi(ST_CollectionExtract(ST_MakeValid(geom), 3)) WHERE NOT ST_IsValid(geom);
  CREATE INDEX IF NOT EXISTS peat_soil_geom_idx ON staging.peat_soil USING gist (geom);
  ANALYZE staging.peat_soil;"
echo "loaded peat soil: $(psql "$DATABASE_URL" -tA -c 'SELECT count(*) FROM staging.peat_soil') polygons of the Thünen Kulisse"
