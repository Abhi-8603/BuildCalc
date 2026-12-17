// Quantity and cost calculations for RCC elements.
// Mix ratios are nominal (cement : sand : aggregate); 1.54 converts wet volume to dry volume.

const MIXES = {
  M15: [1, 2, 4],
  M20: [1, 1.5, 3],
  M25: [1, 1, 2],
};

// Typical steel content as a percentage of concrete volume, by element type.
const STEEL_PERCENT = {
  beam: 2.0,
  column: 2.5,
  slab: 1.0,
  footing: 0.8,
};

const DRY_VOLUME_FACTOR = 1.54;
const CEMENT_DENSITY = 1440; // kg/m3
const CEMENT_BAG_KG = 50;
const STEEL_DENSITY = 7850; // kg/m3

function round(n, d = 2) {
  return Math.round(n * 10 ** d) / 10 ** d;
}

function validateElement(el) {
  const errors = [];
  if (!STEEL_PERCENT[el.type]) errors.push(`Unknown element type: ${el.type}`);
  for (const key of ["length", "width", "depth", "count"]) {
    if (!(Number(el[key]) > 0)) errors.push(`${key} must be a positive number`);
  }
  if (!MIXES[el.grade]) errors.push(`Unknown concrete grade: ${el.grade}`);
  return errors;
}

function calculateElement(el) {
  const volume = el.length * el.width * el.depth * el.count; // m3
  const [c, s, a] = MIXES[el.grade];
  const parts = c + s + a;
  const dry = volume * DRY_VOLUME_FACTOR;
  const cementBags = ((dry * c) / parts) * CEMENT_DENSITY / CEMENT_BAG_KG;
  const sand = (dry * s) / parts;
  const aggregate = (dry * a) / parts;
  const steelKg = volume * (STEEL_PERCENT[el.type] / 100) * STEEL_DENSITY;
  return {
    ...el,
    volume: round(volume, 3),
    cementBags: round(cementBags, 1),
    sand: round(sand, 3),
    aggregate: round(aggregate, 3),
    steelKg: round(steelKg, 1),
  };
}

function calculateEstimate(elements, rates) {
  const items = elements.map(calculateElement);
  const totals = items.reduce(
    (t, i) => ({
      volume: t.volume + i.volume,
      cementBags: t.cementBags + i.cementBags,
      sand: t.sand + i.sand,
      aggregate: t.aggregate + i.aggregate,
      steelKg: t.steelKg + i.steelKg,
    }),
    { volume: 0, cementBags: 0, sand: 0, aggregate: 0, steelKg: 0 }
  );
  const cost = {
    cement: totals.cementBags * rates.cementPerBag,
    sand: totals.sand * rates.sandPerM3,
    aggregate: totals.aggregate * rates.aggregatePerM3,
    steel: totals.steelKg * rates.steelPerKg,
  };
  cost.total = cost.cement + cost.sand + cost.aggregate + cost.steel;
  for (const k of Object.keys(totals)) totals[k] = round(totals[k], 2);
  for (const k of Object.keys(cost)) cost[k] = round(cost[k], 0);
  return { items, totals, cost };
}

module.exports = { MIXES, STEEL_PERCENT, validateElement, calculateElement, calculateEstimate };
