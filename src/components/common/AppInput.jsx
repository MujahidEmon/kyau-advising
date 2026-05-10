import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  multiline = false,
  icon,
  rightIcon,
  onRightIconPress,
  autoFocus = false,
}) {
  const { colors, isDark } = useAppTheme();
  const inputBackground = isDark ? "bg-slate-800/80" : "bg-slate-100";
  const inputTextColor = isDark ? "#ffffff" : "#020617";
  const placeholderColor = isDark ? "#94a3b8" : "#64748b";

  return (
    <View className="mb-4">
      <Text className={`mb-2 text-sm font-bold ${colors.muted}`} style={{ flexShrink: 1, fontFamily: "Lato_700Bold" }}>
        {label}
      </Text>
      <View
        className={`flex-row items-center rounded-2xl border px-4 ${colors.border} ${inputBackground} ${multiline ? "items-start py-3" : "min-h-12 py-2"}`}
        style={{
          shadowColor: "#0f172a",
          shadowOpacity: isDark ? 0.16 : 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
          elevation: 1,
        }}
      >
        {icon ? <Ionicons name={icon} size={18} color={isDark ? "#cbd5e1" : "#475569"} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          autoFocus={autoFocus}
          caretHidden={false}
          cursorColor="#0f766e"
          selectionColor="#0f766e"
          textAlignVertical={multiline ? "top" : "center"}
          className={`flex-1 ${colors.text} ${icon ? "ml-3" : ""} ${multiline ? "min-h-24" : ""}`}
          style={{ minWidth: 0, color: inputTextColor, fontFamily: "Lato_400Regular" }}
          placeholderTextColor={placeholderColor}
        />
        {rightIcon ? (
          <Pressable
            onPress={onRightIconPress}
            className="ml-3 h-9 w-9 items-center justify-center rounded-full"
            accessibilityRole="button"
        >
            <Ionicons name={rightIcon} size={20} color={isDark ? "#cbd5e1" : "#475569"} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
