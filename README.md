# Amer Karim - Heat Conduction

Heat flowing through a wall as a working page: one slab by Fourier's law, a wall built of layers, the U value
of that wall, the energy carried through it over a time, and what adding insulation actually saves.

Every number on the page comes from `lib.js`, the same file the test suite runs.

- Live page: https://amerkarimhm.github.io/Amer-Karim-Heat-Conduction/
- Source: https://github.com/amerkarimhm/Amer-Karim-Heat-Conduction

## What it does

- **One slab**: the heat crossing each second, `k A dT / L`, with the thermal resistance `L / (k A)` beside
  it so the two ways of writing the same law can be checked against each other.
- **A wall of layers**: each layer's resistance, the total, the heat rate through the stack, and the
  temperature drop across each layer, which is how a question about a brick wall with insulation on it is
  answered. The drops always add up to the whole temperature difference.
- **The U value**: the heat crossing one square metre for one kelvin, from the same layers, which is the
  number on a window or a wall's data sheet.
- **The energy over a time**: the rate multiplied by the seconds, so a watt figure becomes joules.
- **What insulation saves**: the same wall with one more layer, the rate before and after, the watts saved
  and the fraction, so the answer is a comparison rather than a single number.
- Refusals: a zero or negative conductivity, thickness, area or time, a wall with no layers, a layer that is
  not written as an object, and an extra layer that is missing.

## Run the tests

```bash
npm test
```

Nine groups cover one slab's resistance, Fourier's law, the two forms agreeing, a two-layer wall with the
drops adding up, the U value, the energy, the insulation saving, what is refused, and the file defining the
global the page calls.

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module, because Node takes the
`module.exports` path and would otherwise hide a broken browser global.

## Files

- `lib.js` - the resistance, the rate, the layers, the U value and the saving, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/conduction.test.mjs` - the suite.

## License

MIT, Amer Karim.