import { useEffect, useState } from "react";
import ElementForm from "./components/ElementForm.jsx";
import ResultTable from "./components/ResultTable.jsx";
import SavedList from "./components/SavedList.jsx";
import * as api from "./api.js";

const DEFAULT_RATES = { cementPerBag: 400, sandPerM3: 1800, aggregatePerM3: 1600, steelPerKg: 70 };

export default function App() {
  const [elements, setElements] = useState([]);
  const [rates, setRates] = useState(DEFAULT_RATES);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const refreshSaved = () => api.listEstimates().then(setSaved).catch((e) => setError(e.message));

  useEffect(() => {
    refreshSaved();
  }, []);

  // Recalculate whenever the elements or rates change
  useEffect(() => {
    if (elements.length === 0) return setResult(null);
    api.calculate(elements, rates).then(setResult).catch((e) => setError(e.message));
  }, [elements, rates]);

  const addElement = (el) => {
    setError("");
    setElements((prev) => [...prev, el]);
  };
  const removeElement = (index) => setElements((prev) => prev.filter((_, i) => i !== index));

  const handleSave = async () => {
    try {
      await api.saveEstimate(name, elements, rates);
      setName("");
      refreshSaved();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleLoad = async (id) => {
    const est = await api.getEstimate(id);
    setElements(est.elements);
    setRates(est.rates);
    setName(est.name);
  };

  const handleDelete = async (id) => {
    await api.deleteEstimate(id);
    refreshSaved();
  };

  return (
    <div className="container">
      <header>
        <h1>BuildCalc</h1>
        <p>RCC quantity and cost estimator for beams, columns, slabs and footings</p>
      </header>

      {error && <pre className="error">{error}</pre>}

      <div className="grid">
        <section className="card">
          <h2>Add element</h2>
          <ElementForm onAdd={addElement} />
          <h2>Material rates (₹)</h2>
          <div className="rates">
            {Object.keys(rates).map((key) => (
              <label key={key}>
                {key}
                <input
                  type="number"
                  value={rates[key]}
                  onChange={(e) => setRates({ ...rates, [key]: Number(e.target.value) })}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Saved estimates</h2>
          <SavedList items={saved} onLoad={handleLoad} onDelete={handleDelete} />
        </section>
      </div>

      <section className="card">
        <h2>Bill of quantities</h2>
        <ResultTable result={result} onRemove={removeElement} />
        {result && (
          <div className="save-row">
            <input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} />
            <button onClick={handleSave}>Save estimate</button>
          </div>
        )}
      </section>
    </div>
  );
}
