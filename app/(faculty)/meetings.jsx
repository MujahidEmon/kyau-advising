import { useEffect, useState } from "react";
import { Alert, Modal, ScrollView, Text, View } from "react-native";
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
  const { colors } = useAppTheme();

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
        <View className="flex-1 justify-end bg-black/40">
          <View className={`rounded-t-3xl p-5 ${colors.card}`}>
            <Text className={`text-lg font-bold ${colors.text}`}>
              {decision === "approved" ? "Approve Meeting" : "Reject Meeting"}
            </Text>
            <Text className={`mt-1 text-sm ${colors.muted}`}>{selectedMeeting?.studentName}</Text>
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
              <AppButton title="Cancel" onPress={() => setSelectedMeeting(null)} variant="light" className="flex-1" />
              <AppButton title="Save" onPress={handleStatus} loading={saving} className="flex-1" />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
