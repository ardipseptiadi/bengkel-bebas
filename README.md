# Bengkel Bebas

A 3D car modification sandbox for phones and computers. Pick one of ten original cars, style it in the garage, run it on the dyno, then drive it in a night parking lot.

It is a plain static site with no build step and nothing to install.

    npx serve .       # run it locally
    npm test          # check the car and option data (Node 22 or newer)
    npm run format    # tidy the code

To deploy on Vercel, import this repository, set Framework Preset to **Other**, and leave the build settings empty.

Needs iOS 15 or newer, or any current browser with WebGL 2.

## Where things are

| Folder              | What it holds                                                                    |
| ------------------- | -------------------------------------------------------------------------------- |
| `src/vehicles/car/` | Everything about cars: designs, options, styles, performance, 3D parts, paint    |
| `src/game/`         | The game around them: workshop, camera, dyno, sound, photo mode, switching modes |
| `src/game/drive/`   | The test lot: physics, controls, objects, effects, driving camera                |
| `src/world/`        | Garage and parking lot scenery                                                   |
| `src/lib/`          | Small helpers, saved data, basic 3D shapes                                       |
| `vendor/`           | three.js 0.170.0 (MIT license)                                                   |

Game code imports cars only through `src/vehicles/car/index.js`. State shared between game modules is in `src/game/app.js`.

## How to add things

**A car.** Copy a file in `src/vehicles/car/designs/`, change the `id` and measurements, and add it to the list in `designs/index.js`. The fields are explained there.

**A style.** Add an entry to `src/vehicles/car/presets.js`. Anything left out goes back to the default.

**A choice for an existing option,** such as a new spoiler. Add it to the group in `options.js`, then handle it where the part is built, in `src/vehicles/car/body/` or `wheels.js`.

**A new option.** Add its default to `DEFAULTS` and a group to a tab in `options.js`. The workshop draws it and saved builds pick up the default. Then use `c.<key>` where it matters:

- a shape: a function in `src/vehicles/car/body/`, listed in `build.js`
- a color or finish: `skin.js`, and mark the group `live`
- weight, power or grip: `performance.js`, and mark the group `live` unless the 3D model changes too

**Game balance.** Weight, grip, suspension and brakes are tables at the top of `performance.js`. Handling is in `src/game/drive/physics.js`.

Run `npm test` afterwards: it catches misspelled options, missing defaults and incomplete cars. Open the page with `#debug` to reach the running game from the browser console as `__g`.

Never rename a car `id` or an option `key`. They are stored in players' browsers.
