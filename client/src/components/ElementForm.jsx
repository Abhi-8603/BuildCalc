import { useState } from "react";

const EMPTY = { type: "beam", grade: "M20", length: "", width: "", depth: "", count: 1 };

export default function ElementForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const el = { ...form };
    for (const k of ["length", "width", "depth", "count"]) el[k] = Number(el[k]);
    onAdd(el);
    setForm(EMPTY);
  };

  return (
    <form onSubmit={handleSubmit} className="element-form">
      <label>
        Type
        <select value={form.type} onChange={update("type")}>
          <option value="beam">Beam</option>
          <option value="column">Column</option>
          <option value="slab">Slab</option>
          <option value="footing">Footing</option>
        </select>
      </label>
      <label>
        Grade
        <select value={form.grade} onChange={update("grade")}>
          <option>M15</option>
          <option>M20</option>
          <option>M25</option>
        </select>
      </label>
      {["length", "width", "depth"].map((k) => (
        <label key={k}>
          {k} (m)
          <input type="number" step="0.01" min="0" required value={form[k]} onChange={update(k)} />
        </label>
      ))}
      <label>
        Count
        <input type="number" min="1" required value={form.count} onChange={update("count")} />
      </label>
      <button type="submit">Add</button>
    </form>
  );
}
