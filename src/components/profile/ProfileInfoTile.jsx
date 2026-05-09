import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export default function ProfileInfoTile({
  icon,
  label,
  value,
  textClass,
  mutedClass,
  color = "#ccfbf1",
  iconColor = "#0f766e",
}) {
  return (
    <View className="mb-5 flex-row items-start">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: color }}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View className="flex-1" style={{ minWidth: 0 }}>
        <Text className={`text-xs ${mutedClass}`}>{label}</Text>
        <Text className={`text-sm font-bold leading-5 ${textClass}`} style={{ flexShrink: 1 }}>
          {value || "Not added"}
        </Text>
      </View>
    </View>
  );
}
