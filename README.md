# Bengkel Bebas

A 3D car and motorcycle modification sandbox for phones and computers. Pick one of ten original cars or three original motorcycles, style it in the garage, run it on the dyno, then take it to a night parking lot.

It is a plain static site with no build step and nothing to install.

    npx serve .       # run it locally
    npm test          # check the vehicle and option data (Node 22 or newer)
    npm run format    # tidy the code

To deploy on Vercel, import this repository, set Framework Preset to **Other**, and leave the build settings empty.

Needs iOS 15 or newer, or any current browser with WebGL 2.

## Where things are

| Folder                  | What it holds                                                                    |
| ----------------------- | -------------------------------------------------------------------------------- |
| `src/vehicles/car/`     | Everything about cars: designs, options, styles, performance, 3D parts, paint    |
| `src/vehicles/bike/`    | The same for motorcycles, plus the rider                                         |
| `src/vehicles/index.js` | Lists the kinds of vehicle and what each must provide                            |
| `src/game/`             | The game around them: workshop, camera, dyno, sound, photo mode, switching modes |
| `src/game/drive/`       | The test lot: physics, controls, objects, effects, driving camera                |
| `src/world/`            | Garage and parking lot scenery                                                   |
| `src/lib/`              | Small helpers, saved data, basic 3D shapes                                       |
| `vendor/`               | three.js 0.170.0 (MIT license)                                                   |

Game code reaches the current kind of vehicle through `app.kind`, so it works for cars and motorcycles alike. Only `src/game/drive/car.js` and `bike.js` (how each one handles) are specific. State shared between game modules is in `src/game/app.js`.

## How to add things

Cars and motorcycles follow the same layout, so everything below works in either `src/vehicles/car/` or `src/vehicles/bike/`.

**A car or motorcycle.** Copy a file in `designs/`, change the `id` and measurements, and add it to the list in `designs/index.js`. The fields are explained there.

**A style.** Add an entry to `presets.js`. Anything left out goes back to the default.

**A choice for an existing option,** such as a new spoiler. Add it to the group in `options.js`, then handle it where the part is built, in `body/` (or `wheels.js` for cars).

**A new option.** Add its default to `DEFAULTS` and a group to a tab in `options.js`. The workshop draws it and saved builds pick up the default. Then use `c.<key>` where it matters:

- a shape: a function in `body/`, listed in `build.js`
- a color or finish: `skin.js`, and mark the group `live`
- weight, power or grip: `performance.js`, and mark the group `live` unless the 3D model changes too

**Another kind of vehicle.** Make a folder with an `index.js` that provides the names listed in `src/vehicles/index.js`, add it to `KINDS`, and add its physics to `PHYSICS` in `src/game/drive/index.js`.

**Game balance.** Weight, grip, suspension and brakes are tables at the top of `performance.js`. Handling is in `src/game/drive/car.js` and `bike.js`.

Run `npm test` afterwards: it catches misspelled options, missing defaults and incomplete vehicles. Open the page with `#debug` to reach the running game from the browser console as `__g`.

Never rename a vehicle `id` or an option `key`. They are stored in players' browsers.
