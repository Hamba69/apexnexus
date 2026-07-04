import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, timeout: 15000 });

export const fetchDirectives = (params = {}) =>
  api.get("/directives", { params }).then((r) => r.data);

export const fetchRegions = () => api.get("/regions").then((r) => r.data);

export const fetchMinistries = () => api.get("/ministries").then((r) => r.data);

export const fetchByMinistry = () =>
  api.get("/analytics/by-ministry").then((r) => r.data);

export const fetchByStatus = () =>
  api.get("/analytics/by-status").then((r) => r.data);

export const generateBriefing = (payload) =>
  api.post("/briefing", payload).then((r) => r.data);
