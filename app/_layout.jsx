import "../global.css";
import {
  Lato_400Regular,
  Lato_700Bold,
  Lato_900Black,
  useFonts,
} from "@expo-google-fonts/lato";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { AppThemeProvider, useAppTheme } from "../src/context/AppThemeContext";
import { AuthProvider } from "../src/context/AuthContext";
import PushNotificationBridge from "../src/components/notifications/PushNotificationBridge";
import LaunchSplash from "../src/components/common/LaunchSplash";

SplashScreen.preventAutoHideAsync().catch(() => {});

Text.defaultProps = Text.defaultProps || {};
Text.defaultProps.style = [{ fontFamily: "Lato_400Regular" }, Text.defaultProps.style];
TextInput.defaultProps = TextInput.defaultProps || {};
TextInput.defaultProps.style = [{ fontFamily: "Lato_400Regular" }, TextInput.defaultProps.style];

function ThemedStatusBar() {
  const { isDark } = useAppTheme();
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

export default function RootLayout() {
  const [showLaunchSplash, setShowLaunchSplash] = useState(true);
  const [fontsLoaded] = useFonts({
    Lato_400Regular,
    Lato_700Bold,
    Lato_900Black,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  const handleLaunchSplashFinish = useCallback(() => {
    setShowLaunchSplash(false);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View className="flex-1">
      <AppThemeProvider>
        <AuthProvider>
          <PushNotificationBridge />
          <ThemedStatusBar />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(student)" />
            <Stack.Screen name="(faculty)" />
            <Stack.Screen name="(admin)" />
          </Stack>
        </AuthProvider>
      </AppThemeProvider>
      {showLaunchSplash ? <LaunchSplash onFinish={handleLaunchSplashFinish} /> : null}
    </View>
  );
}
