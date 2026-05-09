import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../context/AuthContext";

export const useProtectedRole = (allowedRole) => {
  const { user, loading } = useAuth();

  if (loading) {
    return {
      guard: (
        <View className="flex-1 items-center justify-center bg-slate-50">
          <ActivityIndicator color="#0f766e" />
        </View>
      ),
    };
  }

  if (!user) {
    return { guard: <Redirect href="/(auth)/login" /> };
  }

  if (user.mustChangePassword) {
    return { guard: <Redirect href="/(auth)/change-password" /> };
  }

  if (user.role !== allowedRole) {
    return { guard: <Redirect href="/" /> };
  }

  return { guard: null };
};
