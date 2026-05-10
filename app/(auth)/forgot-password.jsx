import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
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
  const params = useLocalSearchParams();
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

  useEffect(() => {
    if (params.role === "faculty" || params.role === "student") {
      setRole(params.role);
    }
    if (typeof params.loginId === "string") {
      setLoginId(params.loginId);
    }
  }, [params.role, params.loginId]);

  const handleRequest = async () => {
    if (!loginId) {
      Alert.alert("Account ID required", `Please enter your ${selectedRole.hint.toLowerCase()}.`);
      return;
    }

    try {
      setLoading(true);
      await requestPasswordReset({ loginId, role, note });
      Alert.alert("Request sent", role === "student" ? "Your advisor can approve this request from the app." : "A super admin can approve this request from the app.");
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
          <View className={`rounded-3xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-200"}`}>
            <PortalLogo size={62} />
          </View>
          <Text className={`mt-5 text-center text-3xl font-bold ${colors.text}`} style={{ fontFamily: "Lato_900Black" }}>Password Help</Text>
          <Text className={`mt-2 text-center text-sm ${colors.muted}`}>Request approval first. You will get a push notification after approval, then set your new password here.</Text>
        </View>

        <View className={`rounded-3xl border p-5 ${colors.border} ${colors.card}`} style={{ elevation: 3 }}>
          <View className={`mb-6 flex-row rounded-3xl p-1 ${isDark ? "bg-slate-900" : "bg-slate-100"}`}>
            {roles.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setRole(item.value)}
                className={`flex-1 items-center justify-center rounded-3xl py-3 ${role === item.value ? (isDark ? "bg-slate-700" : "bg-slate-200") : ""}`}
              >
                <Text className={`text-center text-xs font-bold ${role === item.value ? "text-teal-700" : colors.text}`} style={{ fontFamily: "Lato_700Bold" }}>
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
            <Pressable onPress={() => setApprovedMode(true)} className={`mt-4 rounded-2xl px-4 py-3 ${isDark ? "bg-slate-700" : "bg-teal-100"}`}>
              <Text className={`text-center text-sm font-bold ${isDark ? "text-teal-200" : "text-teal-700"}`} style={{ fontFamily: "Lato_700Bold" }}>Already approved? Set new password</Text>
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
