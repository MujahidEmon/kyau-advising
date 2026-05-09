import { ActivityIndicator, Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function StateMessage({ loading, error, empty, message }) {
  const { colors } = useAppTheme();

  if (loading) {
    return (
      <View className={`rounded-lg p-6 ${colors.card}`}>
        <ActivityIndicator color="#0f766e" />
        <Text className={`mt-3 text-center text-sm ${colors.muted}`}>Loading information...</Text>
      </View>
    );
  }

  if (error || empty) {
    return (
      <View className={`rounded-lg border p-5 ${colors.border} ${colors.card}`}>
        <Text className={`text-center text-sm font-semibold ${colors.muted}`}>
          {message || error || "No data found"}
        </Text>
      </View>
    );
  }

  return null;
}
