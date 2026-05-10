import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import FadeInView from "../../src/components/common/FadeInView";
import PortalLogo from "../../src/components/common/PortalLogo";
import Screen from "../../src/components/common/Screen";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";

const roles = [
  { label: "Super Admin", value: "superAdmin", hint: "Email" },
  { label: "Faculty", value: "faculty", hint: "Faculty ID" },
  { label: "Student", value: "student", hint: "Student ID" },
];

const rememberedLoginKey = "kyau_remembered_login";

export default function Login() {
  const { login } = useAuth();
  const [role, setRole] = useState("student");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors, isDark, toggleTheme } = useAppTheme();

  const selectedRole = roles.find((item) => item.value === role);

  useEffect(() => {
    AsyncStorage.getItem(rememberedLoginKey)
      .then((saved) => {
        if (!saved) return;
        const data = JSON.parse(saved);
        setRole(data.role || "student");
        setLoginId(data.loginId || "");
        setPassword(data.password || "");
        setRememberMe(true);
      })
      .catch(() => {});
  }, []);

  const handleLogin = async () => {
    if (!loginId || !password) {
      Alert.alert("Missing information", "Please enter login ID and password.");
      return;
    }

    try {
      setLoading(true);
      const user = await login({ loginId, password, role });
      if (rememberMe) {
        await AsyncStorage.setItem(rememberedLoginKey, JSON.stringify({ loginId, password, role }));
      } else {
        await AsyncStorage.removeItem(rememberedLoginKey);
      }

      if (user.mustChangePassword) {
        router.replace("/(auth)/change-password");
      } else if (user.role === "student") {
        router.replace("/(student)/home");
      } else if (user.role === "faculty") {
        router.replace("/(faculty)/home");
      } else {
        router.replace("/(admin)/home");
      }
    } catch (error) {
      Alert.alert("Login failed", error.response?.data?.message || "Please check your backend server and credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-8">
        <FadeInView>
          <View className="mb-4 flex-row justify-end">
            <Pressable
              onPress={toggleTheme}
              className={`h-11 w-11 items-center justify-center rounded-full border ${colors.border} ${colors.card}`}
              accessibilityRole="button"
              accessibilityLabel="Switch theme"
            >
              <Ionicons name={isDark ? "sunny-outline" : "moon-outline"} size={21} color={isDark ? "#ffffff" : "#0f172a"} />
            </Pressable>
          </View>
          <View className="mb-7 items-center">
            <View
              className="items-center justify-center rounded-3xl bg-white/80 p-4"
              style={{
                shadowColor: "#0f172a",
                shadowOpacity: 0.1,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 8 },
                elevation: 4,
              }}
            >
              <PortalLogo size={62} />
            </View>
            <Text className={`mt-5 text-center text-3xl font-bold ${colors.text}`} style={{ fontFamily: "Lato_900Black" }}>
              Welcome Back
            </Text>
            <Text className={`mt-2 text-center text-base ${colors.muted}`}>KYAU Advising Portal</Text>
          </View>

          <View
            className={`rounded-3xl border p-6 ${colors.border} ${colors.card}`}
            style={{
              shadowColor: "#0f172a",
              shadowOpacity: isDark ? 0.24 : 0.09,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 12 },
              elevation: 5,
            }}
          >
            <Text className={`text-xl font-bold ${colors.text}`} style={{ fontFamily: "Lato_900Black" }}>Sign In</Text>
            <Text className={`mt-2 text-sm ${colors.muted}`}>Choose your role to continue</Text>

            <View className={`my-8 flex-row rounded-3xl p-1 ${isDark ? "bg-slate-900" : "bg-slate-100"}`}>
              {roles.map((item) => {
                const icon = item.value === "student" ? "person-circle-outline" : item.value === "faculty" ? "people-outline" : "shield-checkmark-outline";
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setRole(item.value)}
                    className={`flex-1 flex-row items-center justify-center rounded-3xl py-3 ${
                      role === item.value ? "bg-white shadow" : ""
                    }`}
                  >
                    <Ionicons name={icon} size={16} color={role === item.value ? "#0f766e" : isDark ? "#cbd5e1" : "#0f172a"} />
                    <Text
                      className={`ml-2 text-center text-xs font-bold ${
                        role === item.value ? "text-teal-700" : colors.text
                      }`}
                      style={{ fontFamily: "Lato_700Bold" }}
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      minimumFontScale={0.85}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <AppInput
              label={selectedRole.hint}
              value={loginId}
              onChangeText={setLoginId}
              placeholder={`Enter ${selectedRole.hint.toLowerCase()}`}
              keyboardType={role === "superAdmin" ? "email-address" : "default"}
              icon="person-outline"
              autoFocus
            />
            <AppInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secureTextEntry={!showPassword}
              icon="lock-closed-outline"
              rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
              onRightIconPress={() => setShowPassword((value) => !value)}
            />
            <Pressable onPress={() => setRememberMe((value) => !value)} className="mb-4 flex-row items-center">
              <View className={`h-5 w-5 items-center justify-center rounded-md border ${rememberMe ? "border-teal-700 bg-teal-700" : colors.border}`}>
                {rememberMe ? <Ionicons name="checkmark" size={15} color="#ffffff" /> : null}
              </View>
              <Text className={`ml-2 text-sm font-semibold ${colors.text}`}>Remember me</Text>
            </Pressable>
            <AppButton title={`Sign In as ${selectedRole.label}`} onPress={handleLogin} loading={loading} className="mt-1" />
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/forgot-password",
                  params: { role: role === "superAdmin" ? "faculty" : role, loginId },
                })
              }
              hitSlop={10}
            >
              <Text className="mt-8 text-center text-sm font-semibold text-teal-800">Need password help?</Text>
            </Pressable>
          </View>

          <View className={`mt-5 rounded-3xl border p-4 ${colors.border} ${colors.card}`}>
            <Text className={`text-sm font-bold ${colors.text}`} style={{ fontFamily: "Lato_700Bold" }}>Demo seed accounts</Text>
            <Text className={`mt-2 text-sm leading-5 ${colors.muted}`}>Admin: admin@kyau.edu.bd / admin123</Text>
            <Text className={`text-sm leading-5 ${colors.muted}`}>Faculty: FAC-1001 / faculty123</Text>
            <Text className={`text-sm leading-5 ${colors.muted}`}>Student: 0622220105101033 / student123</Text>
          </View>

          <Text className={`mt-7 text-center text-xs ${colors.muted}`}>© 2026 Khwaja Yunus Ali University</Text>
        </FadeInView>
      </ScrollView>
    </Screen>
  );
}
