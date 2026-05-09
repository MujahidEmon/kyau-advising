import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { changeUserPassword } from "../../src/api/authApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import Screen from "../../src/components/common/Screen";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function ChangePassword() {
  const { user, markPasswordChanged, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { colors } = useAppTheme();

  const goToRoleHome = () => {
    if (user.role === "student") router.replace("/(student)/home");
    else if (user.role === "faculty") router.replace("/(faculty)/home");
    else router.replace("/(admin)/home");
  };

  const handleSubmit = async () => {
    if (!currentPassword || newPassword.length < 6) {
      Alert.alert("Password required", "New password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      await changeUserPassword({ currentPassword, newPassword });
      await markPasswordChanged();
      Alert.alert("Success", "Password changed successfully.");
      goToRoleHome();
    } catch (error) {
      Alert.alert("Could not change password", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerClassName="flex-grow justify-center px-5 py-8">
        <View className="mb-8">
          <Text className={`text-3xl font-bold ${colors.text}`}>Change Password</Text>
          <Text className={`mt-2 text-base leading-6 ${colors.muted}`}>
            Faculty and students must change the static first-login password before using the app.
          </Text>
        </View>

        <View className={`rounded-lg border p-5 ${colors.border} ${colors.card}`}>
          <AppInput
            label="Current Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
            secureTextEntry
          />
          <AppInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Minimum 6 characters"
            secureTextEntry
          />
          <AppButton title="Update Password" onPress={handleSubmit} loading={loading} />
          <AppButton title="Logout" onPress={logout} variant="light" className="mt-3" />
        </View>
      </ScrollView>
    </Screen>
  );
}
