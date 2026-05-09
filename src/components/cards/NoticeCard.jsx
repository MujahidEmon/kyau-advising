import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export default function NoticeCard({ notice }) {
  const { colors } = useAppTheme();
  const label = notice.label || notice.type || (notice.facultyUserId ? "Advisor Notice" : "Important");

  return (
    <View className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`} style={{ elevation: 2 }}>
      <View className="mb-2 flex-row items-start justify-between gap-3">
        <Text className={`flex-1 text-base font-bold ${colors.text}`} style={{ minWidth: 0 }}>
          {notice.title}
        </Text>
        <Text className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
          {label}
        </Text>
      </View>
      <Text className={`mt-2 text-sm leading-5 ${colors.muted}`}>{notice.message}</Text>
      <Text className="mt-3 text-xs font-medium text-teal-700">{notice.createdAt?.slice?.(0, 10)}</Text>
    </View>
  );
}
