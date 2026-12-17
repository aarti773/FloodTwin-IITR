# Frontend

The [15 December planning review](https://github.com/harshjang/FloodTwin-IITR/pull/10#pullrequestreview-6344538611) assigns this workstream the browser scene, camera, layers and display of supplied results. [PR #6](https://github.com/harshjang/FloodTwin-IITR/pull/6) owns the initial surface-water accumulation and drainage prototype.

## First local preview

From `frontend/`, run `npm.cmd ci` to reproduce the installation and `npm.cmd run dev` to start Vite. Open the printed URL in a WebGL 2 browser. This local prototype uses React and Three.js. The flat 290 × 190 m fixture uses a centred origin with +X east, +Y up and −Z north. It has no geographic reference.

Run `npm.cmd test` for fixture checks and `npm.cmd run build` for the production build. With Vite on port 5173 and Microsoft Edge installed, run `node tests/browser.js` for browser checks.

The following are proposed acceptance criteria for the prototype. The scene starts with a deterministic synthetic layout. Keep a visible **Synthetic example** label throughout navigation. Use generic shapes without real campus names, coordinates or flood values.

1. Open the preview and see the whole example area. Show loading progress or a clear error if the scene cannot start.
2. Orbit, pan and zoom using a mouse or touch. Provide keyboard-accessible controls and a reset action that restores the opening view.
3. As terrain, buildings and roads are introduced, allow each layer to be hidden independently. Keep the camera position unchanged and show the active layers and units.

Use labelled controls with visible keyboard focus. Communicate layer state with text or checkboxes as well as colour. Keep the scene and controls usable on narrow screens. Explain how to recover if the browser cannot initialise 3D rendering.

## Data and integration

`src/site.json` is an invented rectangular plan for this preview. Coordinates start at the southwest corner. Building rows contain centre east, centre north, width, depth and wall height in metres. Road rows omit height. The first road is the marked east-west avenue. Trees are generated separately for this layout.

`src/geometry.js` checks units and footprint bounds before rendering. It maps east, north and elevation to scene coordinates `(east - width/2, elevation, depth/2 - north)`. The inspector reverses that conversion. One scene unit represents one metre. This format is internal to the preview.

The synthetic surface uses an arbitrary zero with no geographic CRS or vertical datum. Smooth ramps in `src/fixture.js` create 0–12 m terraces tailored to these building footprints. The terrain mesh samples them at 1 m spacing. Buildings and trees use the same function at their centres. Roads follow the surface with a 0.28 m visual offset. Colours show ground elevation only. All heights are invented for rendering tests.

The first preview reads local fixtures and requires no remote API or credentials. Document the fixture origin, axis directions and units alongside the geometry. Keep coordinate conversion separate from rendering. Confirm a single study boundary with maintainers before using campus inputs and follow the [data requirements](../data/README.md).

No simulation schema has been agreed. Before connecting results, coordinate with the PR #6 contributor on spatial alignment, units, time and scenario identifiers, missing values, provenance and limitations. Record the agreement and a sample payload before implementing an adapter. Report incompatible data explicitly. Missing results must never appear as zero flood depth.

Distinguish synthetic fixtures, sourced geometry, assumed geometry and simulated results in the interface. Do not present outputs as calibrated depths or operational forecasts.

## Validation and deployment

Each layer has a visibility switch and an opacity slider (10–100%). Hiding a layer retains its opacity. **Reset layers** restores full visibility and opacity without moving the camera. Translucent buildings and trees stop casting shadows to reveal the ground. The elevation legend represents the original colours at full opacity.

Use **Top view** to inspect the synthetic pedestrian layout. **Paths** shows entrance walks and courtyard connections. **Roads** includes the three painted crossings. Paths are 2.4 m wide and follow the synthetic surface. Their bends and tree positions are specific to this fixture. They provide no evidence of real access or evacuation routes.

- Reload the fixture and compare object counts, coordinates and initial camera framing. Check known distances and shared landmarks across layers.
- Exercise navigation and reset with pointer and keyboard. Toggle each available layer twice and verify that other layers stay unchanged.
- Check narrow and desktop layouts, loading failures and unavailable 3D rendering. Record browser, device, viewport, fixture size, load time and frame rate during navigation.

Start with a local browser preview. Hosting, supported browsers, performance targets and the frontend stack remain open. Record proposed architecture decisions using the [decision template](../docs/decisions/0000-template.md) before treating them as approved. Only publish cleared assets and data.
