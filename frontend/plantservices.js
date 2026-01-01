import { API_BASE_URL } from "../api";

export const getMyPlants = (token) =>
  fetch(`${API_BASE_URL}/plant/myplants`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(res => res.json());

export const savePlant = (token, formData) =>
  fetch(`${API_BASE_URL}/plant/save`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  }).then(res => res.json());
