import { Text, View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";
import AppButton from "../common/AppButton";

const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export default function MeetingCard({ meeting, onApprove, onReject }) {
  const { colors } = useAppTheme();

  return (
    <View className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`} style={{ elevation: 2 }}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1" style={{ minWidth: 0 }}>
          <Text className={`text-base font-bold ${colors.text}`}>{meeting.studentName}</Text>
          <Text className={`text-sm ${colors.muted}`}>{meeting.studentId}</Text>
        </View>
        <Text
          className="min-w-20 rounded-full bg-amber-50 px-3 py-1 text-center text-xs font-semibold text-amber-700"
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {statusLabels[meeting.status] || meeting.status}
        </Text>
      </View>
      <Text className={`mt-3 text-sm leading-5 ${colors.muted}`}>{meeting.reason}</Text>
      <Text className="mt-2 text-xs font-medium text-teal-700">{meeting.requestedAt?.slice?.(0, 10)}</Text>
      {meeting.meetingTime ? <Text className={`mt-2 text-sm ${colors.text}`}>Meeting time: {meeting.meetingTime}</Text> : null}
      {meeting.responseMessage ? <Text className={`mt-2 text-sm leading-5 ${colors.muted}`}>{meeting.responseMessage}</Text> : null}
      {meeting.status === "pending" && onApprove && onReject ? (
        <View className="mt-4 flex-row gap-3">
          <AppButton title="Approve" onPress={onApprove} className="flex-1" />
          <AppButton title="Reject" onPress={onReject} variant="danger" className="flex-1" />
        </View>
      ) : null}
    </View>
  );
}
