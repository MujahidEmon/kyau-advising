import { ActivityIndicator, Pressable, Text } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function AppButton({
  title,
  onPress,
  loading = false,
  variant = "primary",
  className = "",
}) {
  const { isDark } = useAppTheme();
  const styles = {
    primary: "bg-teal-700",
    secondary: isDark ? "bg-slate-700" : "bg-slate-900",
    light: isDark ? "bg-slate-800/80 border border-slate-700" : "bg-slate-200 border border-slate-300",
    danger: "bg-rose-600",
  };

  const textStyles = variant === "light" ? (isDark ? "text-white" : "text-slate-900") : "text-white";

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      className={`min-h-12 items-center justify-center rounded-2xl px-4 py-2 ${styles[variant]} ${className} ${
        loading ? "opacity-70" : ""
      }`}
      style={{
        shadowColor: variant === "primary" ? "#0f766e" : "#0f172a",
        shadowOpacity: variant === "light" ? 0.08 : 0.18,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: variant === "light" ? 1 : 4,
      }}
    >
      {loading ? (
        <ActivityIndicator color={variant === "light" && !isDark ? "#0f172a" : "#ffffff"} />
      ) : (
        <Text
          className={`text-center text-sm font-bold ${textStyles}`}
          style={{ fontFamily: "Lato_700Bold" }}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
