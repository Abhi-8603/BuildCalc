const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { validateElement, calculateEstimate } = require("./estimate");
const store = require("./store");

const DEFAULT_RATES = { cementPerBag: 400, sandPerM3: 1800, aggregatePerM3: 1600, steelPerKg: 70 };

function createApp(dataFile) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  function validate(body) {
    const elements = Array.isArray(body.elements) ? body.elements : [];
    if (elements.length === 0) return ["At least one element is required"];
    return elements.flatMap((el, i) => validateElement(el).map((e) => `Element ${i + 1}: ${e}`));
  }

  // Calculate quantities and cost without saving
  app.post("/api/calculate", (req, res) => {
    const errors = validate(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const rates = { ...DEFAULT_RATES, ...(req.body.rates || {}) };
    res.json(calculateEstimate(req.body.elements, rates));
  });

  // CRUD for saved estimates
  app.get("/api/estimates", (req, res) => {
    const list = store.readAll(dataFile).map(({ id, name, createdAt, result }) => ({
      id, name, createdAt, total: result.cost.total,
    }));
    res.json(list);
  });

  app.get("/api/estimates/:id", (req, res) => {
    const item = store.readAll(dataFile).find((e) => e.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Estimate not found" });
    res.json(item);
  });

  app.post("/api/estimates", (req, res) => {
    const errors = validate(req.body);
    if (!req.body.name || !String(req.body.name).trim()) errors.unshift("Project name is required");
    if (errors.length) return res.status(400).json({ errors });
    const rates = { ...DEFAULT_RATES, ...(req.body.rates || {}) };
    const estimate = {
      id: crypto.randomUUID(),
      name: String(req.body.name).trim(),
      createdAt: new Date().toISOString(),
      elements: req.body.elements,
      rates,
      result: calculateEstimate(req.body.elements, rates),
    };
    const all = store.readAll(dataFile);
    all.push(estimate);
    store.writeAll(dataFile, all);
    res.status(201).json(estimate);
  });

  app.delete("/api/estimates/:id", (req, res) => {
    const all = store.readAll(dataFile);
    const next = all.filter((e) => e.id !== req.params.id);
    if (next.length === all.length) return res.status(404).json({ error: "Estimate not found" });
    store.writeAll(dataFile, next);
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp, DEFAULT_RATES };
