// Reads of the Agri-PV facts (lib/db/migrations/0011_agripv_facts.sql; Phase B,
// docs/domain/decision-memo-agripv.md). What they mean is lib/scoring/agripv-rules.ts.

import type { AgripvCellFact, CropOverlap, FieldBlockOverlap } from "@/lib/scoring/agripv-rules";
import type { HabitatOverlap } from "@/lib/scoring/habitat";
import { query } from "../client";

interface FactSqlRow {
  spatial_unit_id: string;
  farmland_share: number | null;
  grassland_share: number | null;
  field_block_source: string | null;
  moor_share: number | null;
  moor_source: string | null;
  soil_quality_mean: number | null;
  soil_quality_min: number | null;
  soil_quality_max: number | null;
  soil_covered_share: number | null;
  soil_source: string | null;
}

const num = (v: number | null): number | null => (v === null ? null : Number(v));

function toFact(r: FactSqlRow): AgripvCellFact {
  return {
    spatialUnitId: r.spatial_unit_id,
    farmlandShare: num(r.farmland_share),
    grasslandShare: num(r.grassland_share),
    fieldBlockSource: r.field_block_source,
    moorShare: num(r.moor_share),
    moorSource: r.moor_source,
    soilQualityMean: num(r.soil_quality_mean),
    soilQualityMin: num(r.soil_quality_min),
    soilQualityMax: num(r.soil_quality_max),
    soilCoveredShare: num(r.soil_covered_share),
    soilSource: r.soil_source,
  };
}

const FACT_COLUMNS = `spatial_unit_id, farmland_share, grassland_share, field_block_source, moor_share, moor_source,
  soil_quality_mean, soil_quality_min, soil_quality_max, soil_covered_share, soil_source`;

export async function listAgripvFactsForUnits(ids: readonly string[]): Promise<AgripvCellFact[]> {
  if (ids.length === 0) return [];
  const rows = await query<FactSqlRow>(
    `SELECT ${FACT_COLUMNS} FROM agripv_cell_fact WHERE spatial_unit_id = ANY($1::uuid[])`,
    [ids],
  );
  return rows.map(toFact);
}

export async function getAgripvFact(spatialUnitId: string): Promise<AgripvCellFact | null> {
  return (await listAgripvFactsForUnits([spatialUnitId]))[0] ?? null;
}

/** The habitat overlaps that carry an FFH habitat type, for a region — the only ones the Agri-PV Prüfhinweise read. */
export async function listLrtHabitatsForPilotRegion(pilotRegion: string): Promise<HabitatOverlap[]> {
  const rows = await query<{
    spatial_unit_id: string;
    biotope_id: string;
    geometry_kind: HabitatOverlap["geometryKind"];
    lrt_code: string;
    lrt_name: string | null;
    share: number | null;
    source_id: string;
  }>(
    `SELECT ho.spatial_unit_id, ho.biotope_id, ho.geometry_kind, ho.lrt_code, ho.lrt_name, ho.share, ho.source_id
     FROM habitat_overlap ho JOIN spatial_unit su ON su.id = ho.spatial_unit_id
     WHERE su.pilot_region = $1 AND ho.lrt_code IS NOT NULL`,
    [pilotRegion],
  );
  return rows.map((r) => ({
    spatialUnitId: r.spatial_unit_id,
    biotopeId: r.biotope_id,
    geometryKind: r.geometry_kind,
    biotopeCode: "",
    biotopeName: "",
    protectionCode: null,
    protectionText: null,
    lrtCode: r.lrt_code,
    lrtName: r.lrt_name,
    lrtGrade: null,
    mappingMethod: null,
    mappedFirst: null,
    mappedLast: null,
    share: num(r.share),
    lengthM: null,
    sourceId: r.source_id,
  }));
}

export async function listCropOverlapsForUnits(ids: readonly string[]): Promise<CropOverlap[]> {
  if (ids.length === 0) return [];
  const rows = await query<{
    spatial_unit_id: string;
    crop_code: string;
    crop_name: string;
    application_year: number;
    share: number;
    source_id: string;
  }>(
    `SELECT spatial_unit_id, crop_code, crop_name, application_year, share, source_id
     FROM crop_overlap WHERE spatial_unit_id = ANY($1::uuid[])
     ORDER BY share DESC, crop_name`,
    [ids],
  );
  return rows.map((r) => ({
    spatialUnitId: r.spatial_unit_id,
    cropCode: r.crop_code,
    cropName: r.crop_name,
    applicationYear: Number(r.application_year),
    share: Number(r.share),
    sourceId: r.source_id,
  }));
}

export async function listFieldBlocksForUnits(ids: readonly string[]): Promise<FieldBlockOverlap[]> {
  if (ids.length === 0) return [];
  const rows = await query<{
    spatial_unit_id: string;
    field_block_id: string;
    category: string;
    field_block_ha: number;
    validity_year: number;
    share: number;
    source_id: string;
  }>(
    `SELECT spatial_unit_id, field_block_id, category, field_block_ha, validity_year, share, source_id
     FROM field_block_overlap WHERE spatial_unit_id = ANY($1::uuid[])
     ORDER BY share DESC, field_block_id`,
    [ids],
  );
  return rows.map((r) => ({
    spatialUnitId: r.spatial_unit_id,
    fieldBlockId: r.field_block_id,
    category: r.category,
    fieldBlockHa: Number(r.field_block_ha),
    validityYear: Number(r.validity_year),
    share: Number(r.share),
    sourceId: r.source_id,
  }));
}
