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
    primary: "bg-teal-800",
    secondary: isDark ? "bg-slate-700" : "bg-slate-900",
    light: isDark ? "bg-slate-800 border border-slate-700" : "bg-white border border-slate-200",
    danger: "bg-rose-600",
  };

  const textStyles = variant === "light" ? (isDark ? "text-white" : "text-slate-900") : "text-white";

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      className={`min-h-12 items-center justify-center rounded-xl px-4 py-2 ${styles[variant]} ${className} ${
        loading ? "opacity-70" : ""
      }`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "light" ? "#0f172a" : "#ffffff"} />
      ) : (
        <Text
          className={`text-center text-sm font-semibold ${textStyles}`}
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
