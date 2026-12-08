import axios from "axios";

// Single Axios instance pointing to the CE2 backend API (Section 24.11 of React notes)
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

export default api;
