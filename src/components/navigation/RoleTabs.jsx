import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../context/AppThemeContext";
import { useProtectedRole } from "../../hooks/useProtectedRole";

function TabIcon({ name, focused, color, size, isDark }) {
  return (
    <View
      className="items-center justify-center rounded-full"
      style={{
        width: 44,
        height: 32,
        backgroundColor: focused ? (isDark ? "#0f766e" : "#ecfdf5") : "transparent",
        shadowColor: "#0f766e",
        shadowOpacity: focused ? 0.18 : 0,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      }}
    >
      <Ionicons name={name} color={color} size={focused ? size + 2 : size} />
    </View>
  );
}

export default function RoleTabs({ role, tabs }) {
  const { guard } = useProtectedRole(role);
  const insets = useSafeAreaInsets();
  const { isDark } = useAppTheme();

  if (guard) return guard;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: isDark ? "#ffffff" : "#0f766e",
        tabBarInactiveTintColor: isDark ? "#94a3b8" : "#64748b",
        tabBarStyle: {
          position: "absolute",
          height: 66 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingHorizontal: 10,
          borderTopWidth: 0,
          backgroundColor: isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(255, 255, 255, 0.96)",
          elevation: 18,
          shadowColor: "#0f172a",
          shadowOpacity: 0.14,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: -6 },
        },
        tabBarItemStyle: {
          borderRadius: 18,
          marginHorizontal: 2,
          paddingVertical: Platform.OS === "ios" ? 2 : 0,
        },
        tabBarLabelStyle: {
          marginTop: 2,
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            href: tab.href,
            ...(tab.icon
              ? {
                  tabBarIcon: ({ focused, color, size }) => (
                    <TabIcon name={tab.icon} focused={focused} color={color} size={size} isDark={isDark} />
                  ),
                }
              : {}),
          }}
        />
      ))}
    </Tabs>
  );
}
