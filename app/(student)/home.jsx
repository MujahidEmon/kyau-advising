import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { getStudentHome, getStudentMeetings, requestMeeting } from "../../src/api/studentApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import AvatarBadge from "../../src/components/common/AvatarBadge";
import FadeInView from "../../src/components/common/FadeInView";
import PortalHeader from "../../src/components/common/PortalHeader";
import PickerField from "../../src/components/common/PickerField";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import MeetingCard from "../../src/components/cards/MeetingCard";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { demoAdvisor, demoNotices } from "../../src/data/demoData";
import { nextDateOptions } from "../../src/utils/pickerOptions";

export default function StudentHome() {
  const { user } = useAuth();
  const [home, setHome] = useState({ student: null, advisor: demoAdvisor, notices: demoNotices, currentCgpa: 3.67 });
  const [reason, setReason] = useState("");
  const [requestedAt, setRequestedAt] = useState("");
  const [meetings, setMeetings] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors, isDark } = useAppTheme();
  const student = home.student || {};
  const advisor = home.advisor || demoAdvisor;
  const studentName = student.name || user?.name || "Student";
  const studentId = student.studentId || user?.studentId || "0622220105101033";
  const currentSemester = student.currentSemester || "4.2";
  const creditsEarned = student.creditsEarned || 108;
  const totalCredits = 140;
  const progress = Math.min(100, Number(((creditsEarned / totalCredits) * 100).toFixed(1)));
  const initials = studentName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "ST";

  useEffect(() => {
    Promise.all([
      getStudentHome().then(setHome).catch(() => {}),
      getStudentMeetings().then((data) => setMeetings(data.meetings || [])).catch(() => {}),
    ]).finally(() => setPageLoading(false));
  }, []);

  const handleMeeting = async () => {
    if (!reason || !requestedAt) {
      Alert.alert("Missing information", "Please add a meeting reason and date.");
      return;
    }

    try {
      setLoading(true);
      await requestMeeting({ reason, requestedAt });
      const data = await getStudentMeetings();
      setMeetings(data.meetings || []);
      setReason("");
      setRequestedAt("");
      Alert.alert("Request sent", "Your advisor will review the meeting request.");
    } catch (error) {
      Alert.alert("Could not send request", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader
        studentName={`Welcome back, ${studentName}`}
        meta={`${studentId}  •  ${student.batch || "CSE-14"}  •  ${currentSemester} Semester`}
        initials={initials}
        photo={student.photo}
      />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        <FadeInView>
          {pageLoading ? <ScreenSkeleton cards={4} header={false} /> : null}
          {!pageLoading ? (
          <>
          <View className="flex-row gap-3">
            <View className={`flex-1 items-center rounded-2xl p-4 ${colors.card}`} style={{ elevation: 3 }}>
              <View className="h-20 w-20 items-center justify-center rounded-full border-4 border-teal-800">
                <Text className={`text-2xl font-bold ${colors.text}`}>{Number(home.currentCgpa || 0).toFixed(2)}</Text>
              </View>
              <Text className={`mt-3 text-sm ${colors.muted}`}>Current CGPA</Text>
            </View>
            <View className={`flex-1 items-center rounded-2xl p-4 ${colors.card}`} style={{ elevation: 3 }}>
              <View className="h-20 w-20 items-center justify-center rounded-full border-4 border-teal-800">
                <Text className={`text-2xl font-bold ${colors.text}`}>{creditsEarned}</Text>
              </View>
              <Text className={`mt-3 text-sm ${colors.muted}`}>Credits Earned</Text>
            </View>
          </View>

          <View className={`mt-4 rounded-2xl p-4 ${isDark ? "bg-slate-800" : "bg-teal-50"}`} style={{ elevation: 2 }}>
            <View className="flex-row items-start justify-between">
              <Text className={`flex-1 pr-3 font-semibold ${colors.text}`} style={{ flexShrink: 1 }}>
                Progress to Graduation
              </Text>
              <Text className="font-bold text-teal-800" style={{ flexShrink: 0 }}>
                {progress}%
              </Text>
            </View>
            <View className="mt-3 h-2 overflow-hidden rounded-full bg-teal-200">
              <View className="h-2 rounded-full bg-teal-800" style={{ width: `${progress}%` }} />
            </View>
            <Text className={`mt-3 text-xs ${colors.muted}`}>{creditsEarned} of {totalCredits} credits completed</Text>
          </View>

          <View className={`mt-4 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Academic Advisor" />
            <View className="mt-5 flex-row items-center">
              <AvatarBadge initials={advisor.name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "AD"} size="sm" className="bg-teal-800" />
              <View className="ml-4 mr-3 flex-1" style={{ minWidth: 0 }}>
                <Text className={`text-base font-bold ${colors.text}`} style={{ flexShrink: 1 }}>
                  {advisor.name}
                </Text>
                <Text className={`text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>
                  {advisor.designation || "Associate Professor"}
                </Text>
                <Text className={`text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>
                  {advisor.department || "Computer Science & Engineering"}
                </Text>
                <Text className={`text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>
                  {advisor.email || "Email not added"}
                </Text>
                <Text className={`text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>
                  {advisor.phone || "Phone not added"}
                </Text>
              </View>
            </View>
          </View>

          <View className={`mt-4 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Request a Meeting" subtitle="Send a request to your advisor" />
            <PickerField label="Preferred Date" value={requestedAt} onChange={setRequestedAt} options={nextDateOptions} icon="calendar-outline" />
            <AppInput label="Reason" value={reason} onChangeText={setReason} placeholder="Write your meeting reason" multiline icon="document-text-outline" />
            <AppButton title="Send Meeting Request" onPress={handleMeeting} loading={loading} />
          </View>

          <View className={`mt-4 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Meeting History" subtitle="Your recent advising requests" />
            {meetings.length === 0 ? (
              <Text className={`text-sm ${colors.muted}`}>No meeting requests yet.</Text>
            ) : (
              meetings.slice(0, 3).map((meeting) => <MeetingCard key={meeting._id} meeting={meeting} />)
            )}
          </View>
          </>
          ) : null}
        </FadeInView>
      </ScrollView>
    </View>
  );
}
