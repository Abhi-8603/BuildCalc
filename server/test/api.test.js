const { test } = require("node:test");
const assert = require("node:assert");
const os = require("os");
const path = require("path");
const fs = require("fs");
const request = require("supertest");
const { createApp } = require("../src/app");
const { calculateElement } = require("../src/estimate");

const beam = { type: "beam", grade: "M20", length: 4, width: 0.23, depth: 0.45, count: 2 };

test("calculates concrete volume and materials for a beam", () => {
  const r = calculateElement(beam);
  assert.strictEqual(r.volume, 0.828);
  assert.strictEqual(r.cementBags, 6.7); // 0.828*1.54/5.5*1440/50 = 6.68
  assert.strictEqual(r.steelKg, 130); // 0.828*2%*7850
});

test("API: calculate, save, list, fetch and delete an estimate", async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bc-")), "data.json");
  const app = createApp(file);

  const calc = await request(app).post("/api/calculate").send({ elements: [beam] });
  assert.strictEqual(calc.status, 200);
  assert.ok(calc.body.cost.total > 0);

  const saved = await request(app).post("/api/estimates").send({ name: "G+1 House", elements: [beam] });
  assert.strictEqual(saved.status, 201);

  const list = await request(app).get("/api/estimates");
  assert.strictEqual(list.body.length, 1);

  const one = await request(app).get(`/api/estimates/${saved.body.id}`);
  assert.strictEqual(one.body.name, "G+1 House");

  const del = await request(app).delete(`/api/estimates/${saved.body.id}`);
  assert.strictEqual(del.status, 204);
});

test("API: rejects invalid input", async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bc-")), "data.json");
  const res = await request(createApp(file))
    .post("/api/calculate")
    .send({ elements: [{ ...beam, length: -1 }] });
  assert.strictEqual(res.status, 400);
  assert.match(res.body.errors[0], /length/);
});
