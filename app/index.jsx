import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator color="#0f766e" />
      </View>
    );
  }

  if (!user) return <Redirect href="/(auth)/login" />;
  if (user.mustChangePassword) return <Redirect href="/(auth)/change-password" />;
  if (user.role === "student") return <Redirect href="/(student)/home" />;
  if (user.role === "faculty") return <Redirect href="/(faculty)/home" />;
  if (user.role === "superAdmin") return <Redirect href="/(admin)/home" />;

  return <Redirect href="/(auth)/login" />;
}
