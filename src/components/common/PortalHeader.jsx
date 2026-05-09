import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../../context/AppThemeContext";
import { useAuth } from "../../context/AuthContext";
import AvatarBadge from "./AvatarBadge";
import PortalLogo from "./PortalLogo";

export default function PortalHeader({
  title = "KYAU Advising",
  subtitle = "Student Portal",
  studentName = "Welcome back!",
  meta = "2021-1-60-123 • 8th Semester",
  initials = "AR",
  photo,
  compact = false,
}) {
  const { colors, isDark, toggleTheme } = useAppTheme();
  const { logout, user } = useAuth();
  const headerBackground = isDark ? "#020617" : "#0f766e";
  const avatarPhoto = photo || user?.photo;
  const avatarInitials = initials || user?.name?.charAt(0) || "KY";

  const handleLogout = () => {
    Alert.alert("Logout", "Do you want to logout from KYAU Advising?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className={colors.header} style={{ backgroundColor: headerBackground }} edges={["top"]}>
      <View
        className="mx-3 mt-2 rounded-b-3xl px-4 pb-5 pt-2"
        style={{
          backgroundColor: headerBackground,
          shadowColor: "#0f172a",
          shadowOpacity: 0.18,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View className="mr-3 flex-1 flex-row items-center" style={{ minWidth: 0 }}>
            <PortalLogo size={42} />
            <View className="ml-3 flex-1" style={{ minWidth: 0 }}>
              <Text className="text-base font-bold text-white" style={{ flexShrink: 1, fontFamily: "Lato_900Black" }}>
                {title}
              </Text>
              <Text className="text-xs text-white/90" style={{ flexShrink: 1 }}>
                {subtitle}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={toggleTheme}
              className="h-10 w-10 items-center justify-center rounded-full"
              accessibilityRole="button"
              accessibilityLabel="Switch theme"
            >
              <Ionicons name={isDark ? "sunny-outline" : "moon-outline"} size={20} color="#ffffff" />
            </Pressable>
            <Pressable
              onPress={handleLogout}
              className="h-10 w-10 items-center justify-center rounded-full"
              accessibilityRole="button"
              accessibilityLabel="Logout"
            >
              <Ionicons name="log-out-outline" size={22} color="#ffffff" />
            </Pressable>
          </View>
        </View>

        {!compact ? (
          <View className="mt-5 flex-row items-center">
            <AvatarBadge initials={avatarInitials} photo={avatarPhoto} size="md" className="bg-amber-500" />
            <View className="ml-4 flex-1">
              <Text className="text-xl font-bold text-white" style={{ flexShrink: 1, fontFamily: "Lato_900Black" }}>
                {studentName}
              </Text>
              <Text className="mt-1 text-sm text-white/90" style={{ flexShrink: 1 }}>
                {meta}
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
