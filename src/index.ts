/** Package identity and rollout metadata for the initial repository baseline. */
export const packageName = "@plasius/gpu-model-core" as const;

export const packageBootstrap = Object.freeze({
  packageName,
  featureFlag: "gpu.model.conversion.enabled",
  status: "bootstrap",
} as const);

export * from "./model-document.js";

export * from "./diagnostics.js";

export * from "./resource-graph.js";

export * from "./adapter-registry.js";

export * from "./voxel-render-material.js";
