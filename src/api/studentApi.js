import api from "./axiosInstance";

export const getStudentHome = async () => {
  const { data } = await api.get("/students/home");
  return data;
};

export const getStudentResults = async () => {
  const { data } = await api.get("/students/results");
  return data;
};

export const getStudentNotices = async () => {
  const { data } = await api.get("/students/notices");
  return data;
};

export const getStudentProfile = async () => {
  const { data } = await api.get("/students/profile");
  return data;
};

export const updateStudentProfile = async (payload) => {
  const { data } = await api.patch("/students/profile", payload);
  return data;
};

export const requestMeeting = async (payload) => {
  const { data } = await api.post("/meetings", payload);
  return data;
};

export const getStudentMeetings = async () => {
  const { data } = await api.get("/meetings/my");
  return data;
};

export const uploadStudentResult = async (payload) => {
  const { data } = await api.post("/students/results", payload);
  return data;
};
