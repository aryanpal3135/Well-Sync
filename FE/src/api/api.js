import axios from "axios";

// Single Axios instance pointing to the deployed API URL or local CE2 backend (Section 24.11 of React notes)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export default api;
