import { apiFetch } from "./apiClient";

// Loading the series also makes the server record today's net worth.
export async function getNetWorthSeries(days = 90) {
  const res = await apiFetch(`/portfolio/performance?days=${days}`);

  if (!res.ok) {
    throw new Error("Failed to load performance data");
  }

  return res.json();
}
