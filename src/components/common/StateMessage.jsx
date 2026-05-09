import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";
import { SkeletonCard } from "./Skeleton";

export default function StateMessage({ loading, error, empty, message }) {
  const { colors } = useAppTheme();

  if (loading) {
    return (
      <View>
        <SkeletonCard lines={3} avatar />
        <SkeletonCard lines={2} />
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
