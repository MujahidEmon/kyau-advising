import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { getFacultyMeetings, updateMeetingStatus } from "../../src/api/facultyApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import ClockTimePicker from "../../src/components/common/ClockTimePicker";
import PortalHeader from "../../src/components/common/PortalHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import MeetingCard from "../../src/components/cards/MeetingCard";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function FacultyMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [decision, setDecision] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [responseMessage, setResponseMessage] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { colors, isDark } = useAppTheme();

  useEffect(() => {
    getFacultyMeetings()
      .then((data) => setMeetings(data.meetings || []))
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, []);

  const openDecision = (meeting, status) => {
    setSelectedMeeting(meeting);
    setDecision(status);
    setMeetingTime("");
    setResponseMessage("");
  };

  const handleStatus = async () => {
    if (decision === "approved" && !meetingTime) {
      Alert.alert("Meeting time required", "Please select a meeting time from the clock list.");
      return;
    }

    try {
      setSaving(true);
      const payload = { status: decision, meetingTime, responseMessage };
      await updateMeetingStatus(selectedMeeting._id, payload);
      setMeetings((current) => current.map((item) => (item._id === selectedMeeting._id ? { ...item, ...payload } : item)));
      setSelectedMeeting(null);
    } catch (error) {
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Meeting Requests" subtitle="Faculty Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        {pageLoading ? <ScreenSkeleton cards={4} /> : null}
        {!pageLoading && meetings.map((meeting) => (
          <MeetingCard
            key={meeting._id}
            meeting={meeting}
            onApprove={() => openDecision(meeting, "approved")}
            onReject={() => openDecision(meeting, "rejected")}
          />
        ))}
      </ScrollView>
      <Modal visible={Boolean(selectedMeeting)} transparent animationType="fade" onRequestClose={() => setSelectedMeeting(null)}>
        <SafeAreaView className="flex-1 justify-end bg-black/40" edges={["bottom"]}>
          <View className={`max-h-[90%] rounded-t-3xl ${colors.card}`}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="p-5">
              <View className="mb-4 flex-row items-start justify-between">
                <View className="mr-3 flex-1" style={{ minWidth: 0 }}>
                  <Text className={`text-lg font-bold ${colors.text}`}>
                    {decision === "approved" ? "Approve Meeting" : "Reject Meeting"}
                  </Text>
                  <Text className={`mt-1 text-sm ${colors.muted}`}>
                    {decision === "approved" ? "Choose a meeting time and optional note." : "Add an optional reason for rejection."}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setSelectedMeeting(null)}
                  className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? "bg-slate-700" : "bg-slate-200"}`}
                >
                  <Ionicons name="close-outline" size={22} color={isDark ? "#ffffff" : "#0f172a"} />
                </Pressable>
              </View>

              <View className={`mb-4 rounded-2xl border p-4 ${colors.border} ${colors.softCard}`}>
                <Text className={`text-base font-bold ${colors.text}`}>{selectedMeeting?.studentName}</Text>
                <Text className={`mt-1 text-sm ${colors.muted}`}>{selectedMeeting?.studentId}</Text>
                <Text className={`mt-3 text-sm leading-5 ${colors.muted}`}>{selectedMeeting?.reason}</Text>
                <Text className="mt-3 text-xs font-bold text-teal-700">{selectedMeeting?.requestedAt?.slice?.(0, 10)}</Text>
              </View>

              {decision === "approved" ? (
                <ClockTimePicker label="Meeting Time" value={meetingTime} onChange={setMeetingTime} />
              ) : null}
              <AppInput
                label={decision === "approved" ? "Message" : "Reject Reason"}
                value={responseMessage}
                onChangeText={setResponseMessage}
                placeholder={decision === "approved" ? "Add meeting notes" : "Optional reason for rejecting"}
                multiline
              />
              <View className="flex-row gap-3">
                <AppButton title="Cancel" onPress={() => setSelectedMeeting(null)} variant="secondary" className="flex-1" />
                <AppButton title={decision === "approved" ? "Approve" : "Reject"} onPress={handleStatus} loading={saving} variant={decision === "approved" ? "primary" : "danger"} className="flex-1" />
              </View>
            </ScrollView>
            </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
