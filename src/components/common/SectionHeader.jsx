import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function SectionHeader({ title, subtitle }) {
  const { colors } = useAppTheme();

  return (
    <View className="mb-3">
      <Text className={`text-xl font-bold ${colors.text}`} style={{ flexShrink: 1 }}>
        {title}
      </Text>
      {subtitle ? (
        <Text className={`mt-1 text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
