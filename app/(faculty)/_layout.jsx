import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { useProtectedRole } from "../../src/hooks/useProtectedRole";

export default function FacultyLayout() {
  const { guard } = useProtectedRole("faculty");
  const insets = useSafeAreaInsets();
  const { isDark } = useAppTheme();
  if (guard) return guard;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#5eead4" : "#0f766e",
        tabBarInactiveTintColor: isDark ? "#94a3b8" : "#64748b",
        tabBarStyle: {
          height: 74 + insets.bottom,
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom, 8),
          borderTopWidth: 1,
          borderTopColor: isDark ? "#1e293b" : "#e2e8f0",
          backgroundColor: isDark ? "#020617" : "#ffffff",
          elevation: 16,
          shadowColor: "#000000",
          shadowOpacity: 0.12,
          shadowRadius: 14,
        },
        tabBarActiveBackgroundColor: isDark ? "#134e4a" : "#ccfbf1",
        tabBarItemStyle: { borderRadius: 20, marginHorizontal: 4, marginVertical: 6, paddingVertical: 4 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="students" options={{ title: "Students", tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="notifications" options={{ title: "Notifications", tabBarIcon: ({ color, size }) => <Ionicons name="notifications-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="meetings" options={{ href: null }} />
    </Tabs>
  );
}
