# Bengkel Bebas

A 3D car modification sandbox for phones and computers. Style a boxy diesel MPV, a Japanese-style sedan or a European-style sedan in the garage, run it on the dyno, then drive it in a night parking lot.

It is a plain static site with no build step.

## Run it locally

    npx serve .

## Deploy on Vercel

Import this repository, set Framework Preset to **Other**, and leave the build settings empty.

## Files

- `index.html`: page, interface and styles
- `game.js`: garage controls, camera, dyno, driving, sound and photo mode
- `cars.js`: the three car designs (shape, lights, engine figures); all original, no real models
- `car.js`: builds a car from its design, plus materials
- `world.js`: garage and parking lot
- `options.js`: parts, colors, styles and the engine power model
- `vendor/`: three.js 0.170.0 (MIT license)

Needs iOS 15 or newer, or any current browser with WebGL 2.
