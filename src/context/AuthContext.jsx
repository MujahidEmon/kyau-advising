import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginUser } from "../api/authApi";

const AuthContext = createContext(null);

const storageKeys = {
  token: "kyau_token",
  user: "kyau_user",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const savedToken = await AsyncStorage.getItem(storageKeys.token);
        const savedUser = await AsyncStorage.getItem(storageKeys.user);

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, []);

  const login = useCallback(async (payload) => {
    const data = await loginUser(payload);
    await AsyncStorage.setItem(storageKeys.token, data.token);
    await AsyncStorage.setItem(storageKeys.user, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const markPasswordChanged = useCallback(async () => {
    const updatedUser = { ...user, mustChangePassword: false };
    await AsyncStorage.setItem(storageKeys.user, JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, [user]);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove([storageKeys.token, storageKeys.user]);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, logout, markPasswordChanged }),
    [user, token, loading, login, logout, markPasswordChanged]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
