# Opaque voxel face appearance

Issue #66 under site #2013. Keep stable authored visual identity and explicit
surface exposure ahead of renderer profiles. The caller derives occlusion from
canonical occupancy or the solver's fragment geometry, not LOD or damage colour.
An interior is opt-in, otherwise use the legacy exterior. Keep authoring semantics
at model core, profile rendering at shader owners, and physical parameter/mass
ownership at the solver. The current addition does not serialize a PVOX manifest,
introduce alpha or declare a shader ABI; face aggregation must not merge differing
exposure/material IDs, and generic profile labels don't introduce physical claims.
