import { apiRequest } from "./apiClient";

export async function createExperiment(payload) {
  return apiRequest("/api/experiments", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getExperiment(experimentId) {
  return apiRequest(`/api/experiments/${encodeURIComponent(experimentId)}`);
}