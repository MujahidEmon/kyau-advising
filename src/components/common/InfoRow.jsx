import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function InfoRow({ label, value }) {
  const { colors } = useAppTheme();

  return (
    <View className={`mb-3 flex-row justify-between gap-4 border-b pb-3 ${colors.border}`}>
      <Text className={`text-sm ${colors.muted}`} style={{ flexShrink: 0 }}>
        {label}
      </Text>
      <Text className={`flex-1 text-right text-sm font-semibold ${colors.text}`} style={{ flexShrink: 1 }}>
        {value || "Not added"}
      </Text>
    </View>
  );
}
