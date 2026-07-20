import axios from "axios";

const api = axios.create({
  baseURL: "https://eld-backend-umber.vercel.app/api/",
  headers: { "Content-Type": "application/json" },
});

export const postConnectionTest = (payload) =>
  api.post("connection-test/", payload);

export default api;
