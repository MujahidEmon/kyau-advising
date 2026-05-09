import api from "./axiosInstance";

export const getFacultyHome = async () => {
  const { data } = await api.get("/faculty/home");
  return data;
};

export const getAssignedStudents = async (params) => {
  const { data } = await api.get("/faculty/students", { params });
  return data;
};

export const getFacultyProfile = async () => {
  const { data } = await api.get("/faculty/profile");
  return data;
};

export const updateFacultyProfile = async (payload) => {
  const { data } = await api.patch("/faculty/profile", payload);
  return data;
};

export const publishNotice = async (payload) => {
  const { data } = await api.post("/faculty/notices", payload);
  return data;
};

export const getFacultyNotifications = async () => {
  const { data } = await api.get("/faculty/notifications");
  return data;
};

export const getStudentPasswordResetRequests = async () => {
  const { data } = await api.get("/faculty/password-reset-requests");
  return data;
};

export const approveStudentPasswordReset = async (id) => {
  const { data } = await api.patch(`/faculty/password-reset-requests/${id}/approve`);
  return data;
};

export const getFacultyMeetings = async () => {
  const { data } = await api.get("/meetings/my");
  return data;
};

export const updateMeetingStatus = async (id, payload) => {
  const body = typeof payload === "string" ? { status: payload } : payload;
  const { data } = await api.patch(`/meetings/${id}/status`, body);
  return data;
};
