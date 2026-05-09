import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { getFaculties, publishAdminNotice, updateCourseWindow, updateResultWindow } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import FadeInView from "../../src/components/common/FadeInView";
import PickerField from "../../src/components/common/PickerField";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import StatCard from "../../src/components/cards/StatCard";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { demoFaculty } from "../../src/data/demoData";
import { batchOptions, noticeAudienceOptions } from "../../src/utils/pickerOptions";

export default function AdminHome() {
  const [faculties, setFaculties] = useState(demoFaculty);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [noticeAudience, setNoticeAudience] = useState("faculty");
  const [noticeBatch, setNoticeBatch] = useState("all");
  const [resultWindowOpen, setResultWindowOpen] = useState(false);
  const [courseWindowOpen, setCourseWindowOpen] = useState(false);
  const [totalCredits, setTotalCredits] = useState("150");
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { colors } = useAppTheme();

  useEffect(() => {
    getFaculties()
      .then((data) => {
        const list = data.faculties || [];
        setFaculties(list);
      })
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, []);

  const handleNotice = async () => {
    if (!noticeTitle || !noticeMessage) {
      Alert.alert("Notice required", "Please add notice title and message.");
      return;
    }

    try {
      setLoading(true);
      await publishAdminNotice({ title: noticeTitle, message: noticeMessage, audience: noticeAudience, batch: noticeBatch });
      setNoticeTitle("");
      setNoticeMessage("");
      Alert.alert("Notice published", "Important notice has been sent.");
    } catch (error) {
      Alert.alert("Publish failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleResultWindow = async () => {
    const next = !resultWindowOpen;
    setResultWindowOpen(next);
    try {
      await updateResultWindow({ isOpen: next });
    } catch (error) {
      setResultWindowOpen(!next);
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    }
  };

  const toggleCourseWindow = async () => {
    const next = !courseWindowOpen;
    setCourseWindowOpen(next);
    try {
      await updateCourseWindow({ isOpen: next, totalCredits: Number(totalCredits) });
    } catch (error) {
      setCourseWindowOpen(!next);
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader
        title="KYAU Advising"
        subtitle="Super Admin Portal"
        studentName={`Welcome back, ${user?.name || "Super Admin"}`}
        meta="Faculty, advisors, semesters, and result windows"
        initials="SA"
      />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        <FadeInView>
          {pageLoading ? <ScreenSkeleton cards={4} header={false} /> : null}
          {!pageLoading ? (
          <>
          <View className="flex-row gap-3">
            <StatCard label="All Faculty" value={faculties.length} tone="slate" />
            <StatCard label="Role" value="Admin" />
          </View>

          <View className="mt-6">
            <SectionHeader title="Faculty Members" />
            {faculties.map((faculty) => (
              <View
                key={faculty._id}
                className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`}
              >
                <Text className={`text-base font-bold ${colors.text}`}>{faculty.name}</Text>
                <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.facultyId}</Text>
                <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.email}</Text>
              </View>
            ))}
          </View>

          <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Assign Advisor" subtitle="Assign selected students from every batch under a faculty member" />
            <AppButton title="Go to Assign Advisor Tab" onPress={() => router.push("/(admin)/assign")} />
          </View>

          <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Important Notice" subtitle="Send to all faculty members or selected student batches" />
            <PickerField label="Send To" value={noticeAudience} onChange={setNoticeAudience} options={noticeAudienceOptions} />
            {noticeAudience === "students" ? <PickerField label="Batch" value={noticeBatch} onChange={setNoticeBatch} options={batchOptions} /> : null}
            <AppInput label="Title" value={noticeTitle} onChangeText={setNoticeTitle} placeholder="Important update" />
            <AppInput label="Message" value={noticeMessage} onChangeText={setNoticeMessage} placeholder="Write the notice" multiline />
            <AppButton title="Publish Important Notice" onPress={handleNotice} loading={loading} />
          </View>

          <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Result Upload Window" subtitle="Allow all students to upload semester results" />
            <AppButton title={resultWindowOpen ? "Close Result Upload" : "Open Result Upload"} onPress={toggleResultWindow} variant={resultWindowOpen ? "danger" : "primary"} />
          </View>

          <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Course Add Window" subtitle="CSE total credits: 164 till 19 batch, 150 in new curriculum" />
            <PickerField
              label="Total Credits"
              value={totalCredits}
              onChange={setTotalCredits}
              options={[
                { label: "164 Credits (till 19 batch)", value: "164" },
                { label: "150 Credits (new curriculum)", value: "150" },
              ]}
            />
            <AppButton title={courseWindowOpen ? "Close Course Upload" : "Open Course Upload"} onPress={toggleCourseWindow} variant={courseWindowOpen ? "danger" : "primary"} />
          </View>
          </>
          ) : null}
        </FadeInView>
      </ScrollView>
    </View>
  );
}
