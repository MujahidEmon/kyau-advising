import api from "./axiosInstance";

export const loginUser = async ({ loginId, password, role }) => {
  const { data } = await api.post("/auth/login", { loginId, password, role });
  return data;
};

export const changeUserPassword = async ({ currentPassword, newPassword }) => {
  const { data } = await api.post("/auth/change-password", { currentPassword, newPassword });
  return data;
};

export const requestPasswordReset = async ({ loginId, role, note }) => {
  const { data } = await api.post("/auth/password-reset/request", { loginId, role, note });
  return data;
};

export const resetApprovedPassword = async ({ loginId, role, newPassword }) => {
  const { data } = await api.post("/auth/password-reset/reset", { loginId, role, newPassword });
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};
