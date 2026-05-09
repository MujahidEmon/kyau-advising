import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { requestPasswordReset, resetApprovedPassword } from "../../src/api/authApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import PortalLogo from "../../src/components/common/PortalLogo";
import Screen from "../../src/components/common/Screen";
import { useAppTheme } from "../../src/context/AppThemeContext";

const roles = [
  { label: "Faculty", value: "faculty", hint: "Faculty ID" },
  { label: "Student", value: "student", hint: "Student ID" },
];

export default function ForgotPassword() {
  const [role, setRole] = useState("student");
  const [loginId, setLoginId] = useState("");
  const [note, setNote] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [approvedMode, setApprovedMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { colors, isDark } = useAppTheme();

  const selectedRole = roles.find((item) => item.value === role);

  const handleRequest = async () => {
    if (!loginId) {
      Alert.alert("Account ID required", `Please enter your ${selectedRole.hint.toLowerCase()}.`);
      return;
    }

    try {
      setLoading(true);
      await requestPasswordReset({ loginId, role, note });
      Alert.alert("Request sent", role === "student" ? "Your advisor can approve this request from the app." : "A super admin can approve this request from the app.");
      setApprovedMode(true);
    } catch (error) {
      Alert.alert("Request failed", error.response?.data?.message || "Please check your account information.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!loginId || !newPassword || !confirmPassword) {
      Alert.alert("Missing information", "Please fill in all fields.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password mismatch", "New password and confirm password must match.");
      return;
    }

    try {
      setLoading(true);
      await resetApprovedPassword({ loginId, role, newPassword });
      Alert.alert("Password reset", "You can now sign in with your new password.");
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Reset blocked", error.response?.data?.message || "Please wait for approval.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-8">
        <View className="mb-8 items-center">
          <PortalLogo size={64} />
          <Text className={`mt-5 text-3xl font-bold ${colors.text}`}>Password Help</Text>
          <Text className={`mt-2 text-center text-sm ${colors.muted}`}>Request approval first. After approval, set your new password here.</Text>
        </View>

        <View className={`rounded-2xl p-5 ${colors.card}`} style={{ elevation: 3 }}>
          <View className={`mb-6 flex-row rounded-2xl p-1 ${isDark ? "bg-slate-700" : "bg-slate-100"}`}>
            {roles.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setRole(item.value)}
                className={`flex-1 items-center justify-center rounded-2xl py-3 ${role === item.value ? "bg-teal-800" : ""}`}
              >
                <Text className={`text-center text-xs font-bold ${role === item.value ? "text-white" : colors.text}`}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <AppInput
            label={selectedRole.hint}
            value={loginId}
            onChangeText={setLoginId}
            placeholder={`Enter ${selectedRole.hint.toLowerCase()}`}
            keyboardType={role === "superAdmin" ? "email-address" : "default"}
            icon="person-outline"
          />
          {!approvedMode ? (
            <>
              <AppInput
                label="Request Note"
                value={note}
                onChangeText={setNote}
                placeholder={role === "student" ? "Example: I forgot my password" : "Example: Need admin approval"}
                icon="document-text-outline"
                multiline
              />
              <AppButton title={role === "student" ? "Request Advisor Approval" : "Request Admin Approval"} onPress={handleRequest} loading={loading} />
            </>
          ) : null}
          {approvedMode ? (
            <>
          <AppInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Minimum 6 characters"
            secureTextEntry={!showPassword}
            icon="lock-closed-outline"
            rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowPassword((value) => !value)}
          />
          <AppInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Retype new password"
            secureTextEntry={!showPassword}
            icon="shield-checkmark-outline"
          />
          <AppButton title="Set Approved Password" onPress={handleReset} loading={loading} />
              <Pressable onPress={() => setApprovedMode(false)} className="mt-4">
                <Text className="text-center text-sm font-bold text-teal-700">Request not approved yet?</Text>
              </Pressable>
            </>
          ) : (
            <Pressable onPress={() => setApprovedMode(true)} className="mt-4">
              <Text className="text-center text-sm font-bold text-teal-700">Already approved? Set new password</Text>
            </Pressable>
          )}
          <Pressable onPress={() => router.replace("/(auth)/login")} className="mt-5 flex-row items-center justify-center">
            <Ionicons name="arrow-back-outline" size={18} color="#0f766e" />
            <Text className="ml-2 text-sm font-bold text-teal-700">Back to login</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}
