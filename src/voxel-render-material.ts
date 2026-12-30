/** Closed appearance vocabulary. These are shading intents, not physics types. */
export type VoxelSurfaceProfile = "plain" | "rock" | "wood" | "metal" | "cloth" | "skin" | "hair";
export type VoxelFaceExposure = "exterior" | "interior";
export interface VoxelRenderSurface {
  readonly profile: VoxelSurfaceProfile;
  readonly color: readonly [number, number, number];
  readonly roughness: number;
  readonly metalness: number;
}
export interface VoxelRenderMaterial {
  readonly id: string;
  readonly exterior: VoxelRenderSurface;
  readonly interior?: VoxelRenderSurface;
}
export interface ResolvedVoxelRenderSurface {
  readonly materialId: string;
  readonly exposure: VoxelFaceExposure;
  readonly surface: VoxelRenderSurface;
}
const profiles = new Set<VoxelSurfaceProfile>(["plain", "rock", "wood", "metal", "cloth", "skin", "hair"]);
const idPattern = /^[a-z][a-z0-9._-]{0,63}$/u;
const unit = (value: number) => Number.isFinite(value) && value >= 0 && value <= 1;

function cloneSurface(input: VoxelRenderSurface): VoxelRenderSurface {
  if (!input || !profiles.has(input.profile) || !Array.isArray(input.color) ||
    input.color.length !== 3 || ![...input.color, input.roughness, input.metalness].every(unit)) {
    throw new TypeError("invalid-material-surface");
  }
  const [r, g, b] = input.color;
  return Object.freeze({
    profile: input.profile,
    color: Object.freeze([r, g, b] as const),
    roughness: input.roughness,
    metalness: input.metalness,
  });
}

/** Immutable opaque visual palette; identity never depends on colour, LOD or exposure. */
export function createVoxelRenderPalette(records: readonly VoxelRenderMaterial[]) {
  if (!Array.isArray(records) || records.length < 1 || records.length > 256) {
    throw new TypeError("invalid-material-palette");
  }
  const palette = new Map<string, Omit<VoxelRenderMaterial, "interior"> & {interior: VoxelRenderSurface}>();
  for (const record of records as readonly VoxelRenderMaterial[]) {
    if (!record || typeof record.id !== "string" || !idPattern.test(record.id) || palette.has(record.id)) {
      throw new TypeError("invalid-material-id");
    }
    const exterior = cloneSurface(record.exterior);
    const interior = record.interior === undefined ? exterior : cloneSurface(record.interior);
    palette.set(record.id, {id: record.id, exterior, interior});
  }
  return Object.freeze({
    resolve(materialId: string, exposure: VoxelFaceExposure): ResolvedVoxelRenderSurface {
      const material = palette.get(materialId);
      if (!material || (exposure !== "exterior" && exposure !== "interior")) {
        throw new TypeError("invalid-face-material");
      }
      return Object.freeze({materialId, exposure, surface: material[exposure]});
    },
  });
}

/** Use canonical authored and current face occupancy, never render-LOD neighbours. */
export function classifyVoxelFace(authoredOccluded: boolean, currentlyOccluded: boolean): VoxelFaceExposure | null {
  if (typeof authoredOccluded !== "boolean" || typeof currentlyOccluded !== "boolean") {
    throw new TypeError("invalid-face-exposure");
  }
  return currentlyOccluded ? null : authoredOccluded ? "interior" : "exterior";
}
