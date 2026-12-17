export default function SavedList({ items, onLoad, onDelete }) {
  if (items.length === 0) return <p className="muted">No saved estimates yet.</p>;
  return (
    <ul className="saved">
      {items.map((e) => (
        <li key={e.id}>
          <div>
            <strong>{e.name}</strong>
            <small>{new Date(e.createdAt).toLocaleDateString()} · ₹{e.total.toLocaleString("en-IN")}</small>
          </div>
          <div>
            <button className="link" onClick={() => onLoad(e.id)}>Open</button>
            <button className="link danger" onClick={() => onDelete(e.id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
