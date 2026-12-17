// Small wrapper around fetch for the BuildCalc REST API
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error((data.errors || [data.error]).join("\n"));
  return data;
}

export const calculate = (elements, rates) =>
  request("/calculate", { method: "POST", body: JSON.stringify({ elements, rates }) });
export const listEstimates = () => request("/estimates");
export const getEstimate = (id) => request(`/estimates/${id}`);
export const saveEstimate = (name, elements, rates) =>
  request("/estimates", { method: "POST", body: JSON.stringify({ name, elements, rates }) });
export const deleteEstimate = (id) => request(`/estimates/${id}`, { method: "DELETE" });
