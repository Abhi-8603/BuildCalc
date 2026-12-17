const inr = (n) => "₹" + n.toLocaleString("en-IN");

export default function ResultTable({ result, onRemove }) {
  if (!result) return <p className="muted">Add an element to see quantities.</p>;
  const { items, totals, cost } = result;

  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Element</th>
            <th>Size (m)</th>
            <th>Nos.</th>
            <th>Concrete (m³)</th>
            <th>Cement (bags)</th>
            <th>Sand (m³)</th>
            <th>Aggregate (m³)</th>
            <th>Steel (kg)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((i, idx) => (
            <tr key={idx}>
              <td>{i.type} ({i.grade})</td>
              <td>{i.length} × {i.width} × {i.depth}</td>
              <td>{i.count}</td>
              <td>{i.volume}</td>
              <td>{i.cementBags}</td>
              <td>{i.sand}</td>
              <td>{i.aggregate}</td>
              <td>{i.steelKg}</td>
              <td><button className="link" onClick={() => onRemove(idx)}>Remove</button></td>
            </tr>
          ))}
          <tr className="total">
            <td colSpan={3}>Total</td>
            <td>{totals.volume}</td>
            <td>{totals.cementBags}</td>
            <td>{totals.sand}</td>
            <td>{totals.aggregate}</td>
            <td>{totals.steelKg}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
      <div className="cost">
        <span>Cement {inr(cost.cement)}</span>
        <span>Sand {inr(cost.sand)}</span>
        <span>Aggregate {inr(cost.aggregate)}</span>
        <span>Steel {inr(cost.steel)}</span>
        <strong>Total {inr(cost.total)}</strong>
      </div>
    </>
  );
}
