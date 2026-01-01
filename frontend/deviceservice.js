export const getDevices = (token) =>
  fetch(`${API_BASE_URL}/devices`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(res => res.json());
