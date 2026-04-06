import axios from "axios";
import { getToken } from "@/services/tokenStorage";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const getStudentsList = () => api.get("/auth/students-list");
export const studentLogin = (first_name, last_name, group) =>
  api.post("/auth/student-login", { first_name, last_name, group });

export const adminLogin = (email, password) =>
  api.post("/auth/admin-login", { email, password });

export const getMe = () => api.get("/auth/me");

// Responses
export const saveResponse = (data) => api.post("/responses", data);
export const saveBulkResponses = (responses) => api.post("/responses/bulk", { responses });
export const getMyResponses = () => api.get("/responses/mine");
export const agreeRules = () => api.post("/responses/agree-rules");

// Videos
export const uploadVideo = (screenId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post(`/videos/upload?screen_id=${screenId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

// AI
export const aiEvaluate = (data) => api.post("/ai/evaluate", data);
export const getMyEvaluations = () => api.get("/ai/evaluations/mine");
export const transcribeVideo = (screenId) => api.post(`/ai/transcribe/${screenId}`);

// Buddy
export const getStudentsForBuddy = () => api.get("/buddy/students");
export const saveBuddyFeedback = (data) => api.post("/buddy/feedback", data);
export const getBuddyFeedback = (studentId) => api.get(`/buddy/feedback/${studentId}`);

// Admin
export const adminGetStudents = () => api.get("/admin/students");
export const adminGetResponses = (params) => api.get("/admin/responses", { params });
export const adminGetBuddyFeedbacks = () => api.get("/admin/buddy-feedbacks");
export const adminGetTranscriptions = (params) => api.get("/admin/transcriptions", { params });
export const adminExportCSV = () =>
  api.get("/admin/export/csv", { responseType: "blob" });

// AI Summaries
export const generateStudentSummary = (studentId) =>
  api.post(`/admin/student-summary/${studentId}`);
export const getStudentSummary = (studentId) =>
  api.get(`/admin/student-summary/${studentId}`);
export const getAllSummaries = () => api.get("/admin/all-summaries");

export default api;
