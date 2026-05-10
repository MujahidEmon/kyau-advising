import api from "./axiosInstance";

export const getFaculties = async () => {
  const { data } = await api.get("/admin/faculties");
  return data;
};

export const getStudents = async (params) => {
  const { data } = await api.get("/admin/students", { params });
  return data;
};

export const createFaculty = async (payload) => {
  const { data } = await api.post("/admin/faculties", payload);
  return data;
};

export const createStudent = async (payload) => {
  const { data } = await api.post("/admin/students", payload);
  return data;
};

export const assignAdvisor = async (payload) => {
  const { data } = await api.post("/admin/advisor-assignments", payload);
  return data;
};

export const getAdvisorAssignments = async () => {
  const { data } = await api.get("/admin/advisor-assignments");
  return data;
};

export const replaceAdvisorStudents = async (payload) => {
  const { data } = await api.patch("/admin/advisor-assignments/students", payload);
  return data;
};

export const publishAdminNotice = async (payload) => {
  const { data } = await api.post("/admin/notices", payload);
  return data;
};

export const updateResultWindow = async (payload) => {
  const { data } = await api.patch("/admin/result-upload-window", payload);
  return data;
};

export const updateCourseWindow = async (payload) => {
  const { data } = await api.patch("/admin/course-upload-window", payload);
  return data;
};

export const updateStudentAccess = async (payload) => {
  const { data } = await api.patch("/admin/student-access", payload);
  return data;
};

export const updateFaculty = async (id, payload) => {
  const { data } = await api.patch(`/admin/faculties/${id}`, payload);
  return data;
};

export const removeFaculty = async (id) => {
  const { data } = await api.delete(`/admin/faculties/${id}`);
  return data;
};

export const updateStudent = async (id, payload) => {
  const { data } = await api.patch(`/admin/students/${id}`, payload);
  return data;
};

export const getFacultyPasswordResetRequests = async () => {
  const { data } = await api.get("/admin/password-reset-requests");
  return data;
};

export const approveFacultyPasswordReset = async (id) => {
  const { data } = await api.patch(`/admin/password-reset-requests/${id}/approve`);
  return data;
};

export const promoteSemester = async (payload) => {
  const { data } = await api.post("/admin/semester-promotion", payload);
  return data;
};
