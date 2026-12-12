import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const H = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the thermal resistance of one slab", () => {
  close(H.thermalResistance(0.1, 0.5, 2), 0.1);
  close(H.thermalResistance(0.2, 0.6, 10), 0.2 / 6);
});

test("Fourier's law for one slab", () => {
  close(H.rate(0.5, 2, 20, 0.1), 200);
  close(H.rate(0.6, 10, 15, 0.2), 450);
  close(H.rate(0.5, 2, 0, 0.1), 0, 1e-12);
});

test("the rate is the temperature difference over the resistance", () => {
  const r = H.thermalResistance(0.1, 0.5, 2);
  close(20 / r, H.rate(0.5, 2, 20, 0.1));
});

test("a stack of two layers, brick and insulation", () => {
  const wall = H.throughLayers([
    { thickness: 0.2, conductivity: 0.6 },
    { thickness: 0.1, conductivity: 0.04 }
  ], 10, 15);
  close(wall.resistance, 0.2 / 6 + 0.1 / 0.4);
  close(wall.rate, 15 / (0.2 / 6 + 0.25));
  close(wall.layers[0].drop + wall.layers[1].drop, 15);
  assert.ok(wall.layers[1].drop > wall.layers[0].drop, "the insulation takes most of the drop");
});

test("the U value of a wall", () => {
  close(H.uValue([{ thickness: 0.2, conductivity: 0.6 }, { thickness: 0.1, conductivity: 0.04 }]), 1 / (0.2 / 0.6 + 2.5));
  close(H.uValue([{ thickness: 0.1, conductivity: 0.5 }]), 5);
});

test("the energy carried in a time", () => {
  close(H.energy(200, 3600), 720000);
  close(H.energy(200, 1), 200);
});

test("adding insulation and what it saves", () => {
  const before = [{ thickness: 0.2, conductivity: 0.6 }];
  const saved = H.withExtraLayer(before, { thickness: 0.1, conductivity: 0.04 }, 10, 15);
  close(saved.before, 450);
  close(saved.after, 15 / (0.2 / 6 + 0.25));
  close(saved.saved, 450 - 15 / (0.2 / 6 + 0.25));
  assert.ok(saved.fractionSaved > 0.8);
  assert.ok(saved.fractionSaved < 1);
});

test("what is refused", () => {
  assert.throws(() => H.rate(0, 2, 20, 0.1), /معامل التوصيل/);
  assert.throws(() => H.rate(0.5, 2, 20, 0), /السُمك/);
  assert.throws(() => H.throughLayers([], 10, 15), /طبقات الحيطة/);
  assert.throws(() => H.throughLayers([{ thickness: 0, conductivity: 1 }], 10, 15), /السُمك/);
  assert.throws(() => H.uValue([]), /طبقات الحيطة/);
  assert.throws(() => H.energy(100, 0), /الزمن/);
  assert.throws(() => H.withExtraLayer([{ thickness: 0.2, conductivity: 0.6 }], null, 10, 15), /الطبقة الزيادة/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.HeatConduction, "object");
  assert.equal(context.HeatConduction.rate(0.5, 2, 20, 0.1), 200);
});