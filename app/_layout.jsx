import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppThemeProvider } from "../src/context/AppThemeContext";
import { AuthProvider } from "../src/context/AuthContext";

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(student)" />
          <Stack.Screen name="(faculty)" />
          <Stack.Screen name="(admin)" />
        </Stack>
      </AuthProvider>
    </AppThemeProvider>
  );
}
