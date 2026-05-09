import api from "./axiosInstance";

export const registerPushToken = async (payload) => {
  const { data } = await api.post("/notifications/register", payload);
  return data;
};

export const unregisterPushToken = async (expoPushToken) => {
  const { data } = await api.post("/notifications/unregister", { expoPushToken });
  return data;
};
