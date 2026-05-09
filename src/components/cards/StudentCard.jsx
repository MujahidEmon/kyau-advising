import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function StudentCard({ student }) {
  const { colors } = useAppTheme();

  return (
    <View className={`mb-3 rounded-lg border p-4 ${colors.border} ${colors.card}`}>
      <View className="flex-row items-center justify-between">
        <Text className={`flex-1 pr-3 text-base font-bold ${colors.text}`} style={{ flexShrink: 1 }}>
          {student.name}
        </Text>
        <Text className="rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-700">
          {student.batch}
        </Text>
      </View>
      <Text className={`mt-1 text-sm ${colors.muted}`}>{student.studentId}</Text>
      <Text className={`mt-2 text-sm ${colors.muted}`}>{student.email}</Text>
      <Text className={`mt-1 text-sm ${colors.muted}`}>{student.phone}</Text>
    </View>
  );
}
