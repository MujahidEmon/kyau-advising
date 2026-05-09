import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function ResultCard({ result }) {
  const { colors } = useAppTheme();

  return (
    <View className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`} style={{ elevation: 2 }}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3" style={{ minWidth: 0 }}>
          <Text className={`text-base font-bold ${colors.text}`} style={{ flexShrink: 1 }}>{result.semester}</Text>
          <Text className={`mt-1 text-sm ${colors.muted}`}>Semester result</Text>
        </View>
        <Text className="text-2xl font-bold text-teal-700">{Number(result.cgpa).toFixed(2)}</Text>
      </View>
      {result.courses?.length ? (
        <View className="mt-3">
          {result.courses.map((course, index) => (
            <Text key={`${course.name}-${index}`} className={`text-sm ${colors.muted}`}>
              {course.name} • {course.credit} credit
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
