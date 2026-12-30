import { describe, expect, it } from "vitest";
import { classifyVoxelFace, createVoxelRenderPalette, type VoxelFaceExposure, type VoxelRenderSurface } from "../src/index.js";

const exterior: VoxelRenderSurface = {profile:"rock", color:[0.08, 0.12, 0.16], roughness:0.7, metalness:0};
const interior: VoxelRenderSurface = {profile:"rock", color:[0.52, 0.49, 0.43], roughness:0.91, metalness:0};
describe("opaque voxel surfaces", () => {
  it("preserves material identity and uses authored interior only when a formerly hidden face is exposed", () => {
    const palette = createVoxelRenderPalette([{id:"masonry", exterior, interior}]);
    expect(classifyVoxelFace(true, true)).toBeNull();
    expect(classifyVoxelFace(false, true)).toBeNull();
    expect(classifyVoxelFace(false, false)).toBe("exterior");
    const exposed = classifyVoxelFace(true, false);
    if (exposed === null) throw Error("Expected exposed face");
    expect(palette.resolve("masonry", exposed)).toEqual({materialId:"masonry", exposure:"interior", surface:interior});
    expect(palette.resolve("masonry", "exterior").surface).toEqual(exterior);
  });
  it("does not infer identity from identical colour or change it when a representation drops faces", () => {
    const palette = createVoxelRenderPalette([
      {id:"rock.outer-wall", exterior, interior},
      {id:"rock.courtyard", exterior, interior},
    ]);
    const fine = ["rock.outer-wall", "rock.outer-wall", "rock.courtyard"] as const;
    const coarse = [fine[0], fine[2]] as const;
    expect(coarse.map(id => palette.resolve(id, "exterior").materialId)).toEqual(
      ["rock.outer-wall", "rock.courtyard"],
    );
    expect(palette.resolve(coarse[0], "exterior").surface).toEqual(
      palette.resolve(coarse[1], "exterior").surface,
    );
    expect(palette.resolve(coarse[0], "interior").materialId).toBe(
      palette.resolve(fine[0], "exterior").materialId,
    );
  });
  it("detaches source values, reuses the exterior for legacy assets, and rejects ambiguous or invalid data", () => {
    const palette = createVoxelRenderPalette([{id:"masonry", exterior}]);
    const outside = palette.resolve("masonry", "exterior").surface;
    expect(outside).not.toBe(exterior);
    expect(Object.isFrozen(outside.color)).toBe(true);
    expect(palette.resolve("masonry", "interior").surface).toBe(outside);
    expect(() => createVoxelRenderPalette([])).toThrow("invalid-material-palette");
    expect(() => createVoxelRenderPalette([{id:"bad id", exterior}])).toThrow("invalid-material-id");
    expect(() => createVoxelRenderPalette([{id:"a", exterior}, {id:"a", exterior}])).toThrow("invalid-material-id");
    expect(() => createVoxelRenderPalette([{id:"a", exterior:{...exterior, roughness:NaN}}])).toThrow("invalid-material-surface");
    expect(() => palette.resolve("unknown", "exterior")).toThrow("invalid-face-material");
    expect(() => palette.resolve("masonry", "unknown" as VoxelFaceExposure)).toThrow("invalid-face-material");
    expect(() => classifyVoxelFace(1 as unknown as boolean, false)).toThrow("invalid-face-exposure");
  });
});
