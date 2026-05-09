import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { approveStudentPasswordReset, getFacultyNotifications, getStudentPasswordResetRequests } from "../../src/api/facultyApi";
import AppButton from "../../src/components/common/AppButton";
import PortalHeader from "../../src/components/common/PortalHeader";
import NoticeCard from "../../src/components/cards/NoticeCard";
import StateMessage from "../../src/components/common/StateMessage";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function FacultyNotifications() {
  const { colors } = useAppTheme();
  const [notices, setNotices] = useState([]);
  const [resetRequests, setResetRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getFacultyNotifications().catch(() => ({ notices: [] })),
      getStudentPasswordResetRequests().catch(() => ({ requests: [] })),
    ])
      .then(([noticeData, requestData]) => {
        setNotices(noticeData.notices || []);
        setResetRequests(requestData.requests || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (request) => {
    try {
      await approveStudentPasswordReset(request._id);
      setResetRequests((current) => current.filter((item) => item._id !== request._id));
      Alert.alert("Approved", "Student can now set a new password from the login screen.");
    } catch (error) {
      Alert.alert("Approval failed", error.response?.data?.message || "Please try again.");
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Notifications" subtitle="Faculty Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        {loading ? <StateMessage loading /> : null}
        {resetRequests.map((request) => (
          <View key={request._id} className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`}>
            <Text className={`text-base font-bold ${colors.text}`}>{request.requesterName}</Text>
            <Text className={`mt-1 text-sm ${colors.muted}`}>{request.loginId}</Text>
            <Text className={`mt-2 text-sm ${colors.muted}`}>{request.note || "Password reset requested"}</Text>
            <AppButton title="Approve Password Reset" onPress={() => handleApprove(request)} className="mt-4" />
          </View>
        ))}
        {!loading && resetRequests.length === 0 && notices.length === 0 ? <StateMessage empty message="Admin notices and password approvals will appear here." /> : null}
        {notices.map((notice) => (
          <NoticeCard key={notice._id} notice={notice} />
        ))}
      </ScrollView>
    </View>
  );
}
