// Amer Karim Heat Conduction - what flows through a wall, a window or a stack of layers (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // The thermal resistance of a slab: thickness over conductivity times area, in kelvin per watt.
  function thermalResistance(thickness, conductivity, area) {
    return positive(thickness, 'السُمك') / (positive(conductivity, 'معامل التوصيل') * positive(area, 'المساحة'));
  }

  // Fourier's law: the heat crossing a slab each second, in watts.
  function rate(conductivity, area, temperatureDifference, thickness) {
    return positive(conductivity, 'معامل التوصيل') * positive(area, 'المساحة') *
      num(temperatureDifference, 'فرق الحرارة') / positive(thickness, 'السُمك');
  }

  // A stack of layers of the same area: the resistances add and the same heat crosses each one.
  function throughLayers(layers, area, temperatureDifference) {
    if (!Array.isArray(layers) || layers.length === 0) throw new Error('اكتب طبقات الحيطة');
    var a = positive(area, 'المساحة');
    var dT = num(temperatureDifference, 'فرق الحرارة');
    var resistances = layers.map(function (layer, i) {
      if (!layer || typeof layer !== 'object') throw new Error('الطبقة ' + (i + 1) + ' مش مكتوبة صح');
      return thermalResistance(layer.thickness, layer.conductivity, a);
    });
    var total = resistances.reduce(function (x, y) { return x + y; }, 0);
    var watts = dT / total;
    return {
      resistance: total,
      rate: watts,
      layers: layers.map(function (layer, i) {
        return {
          thickness: Number(layer.thickness),
          conductivity: Number(layer.conductivity),
          resistance: resistances[i],
          drop: watts * resistances[i]
        };
      })
    };
  }

  // The U value of a wall: the heat crossing one square metre for one kelvin.
  function uValue(layers) {
    if (!Array.isArray(layers) || layers.length === 0) throw new Error('اكتب طبقات الحيطة');
    var perArea = layers.map(function (layer, i) {
      if (!layer || typeof layer !== 'object') throw new Error('الطبقة ' + (i + 1) + ' مش مكتوبة صح');
      return positive(layer.thickness, 'السُمك') / positive(layer.conductivity, 'معامل التوصيل');
    }).reduce(function (x, y) { return x + y; }, 0);
    return 1 / perArea;
  }

  // The energy carried through in a time, in joules.
  function energy(watts, seconds) {
    return num(watts, 'القدرة') * positive(seconds, 'الزمن');
  }

  // The same wall before and after adding insulation, which is the comparison a question usually asks.
  function withExtraLayer(layers, extra, area, temperatureDifference) {
    if (!Array.isArray(layers) || layers.length === 0) throw new Error('اكتب طبقات الحيطة');
    if (!extra || typeof extra !== 'object') throw new Error('اكتب الطبقة الزيادة');
    var before = throughLayers(layers, area, temperatureDifference);
    var after = throughLayers(layers.concat([extra]), area, temperatureDifference);
    return {
      before: before.rate,
      after: after.rate,
      saved: before.rate - after.rate,
      fractionSaved: (before.rate - after.rate) / before.rate
    };
  }

  var api = {
    thermalResistance: thermalResistance,
    rate: rate,
    throughLayers: throughLayers,
    uValue: uValue,
    energy: energy,
    withExtraLayer: withExtraLayer
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.HeatConduction = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);