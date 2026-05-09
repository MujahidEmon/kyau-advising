import { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { getFacultyHome, publishNotice } from "../../src/api/facultyApi";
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
import { batchOptions } from "../../src/utils/pickerOptions";

export default function FacultyHome() {
  const [home, setHome] = useState({ studentCount: 32, pendingMeetings: 4, batches: ["CSE-24"] });
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [batch, setBatch] = useState("all");
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { colors } = useAppTheme();

  useEffect(() => {
    getFacultyHome()
      .then(setHome)
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, []);

  const handlePublish = async () => {
    if (!title || !message) {
      Alert.alert("Notice required", "Please add notice title and message.");
      return;
    }

    try {
      setLoading(true);
      await publishNotice({ title, message, batch });
      setTitle("");
      setMessage("");
      Alert.alert("Published", "Notice is now visible to assigned students.");
    } catch (error) {
      Alert.alert("Publish failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader
        title="KYAU Advising"
        subtitle="Faculty Portal"
        studentName={`Welcome back, ${user?.name || "Faculty"}`}
        meta={`${user?.facultyId || "Faculty ID"}  •  Advisor Dashboard`}
        initials={(user?.name || "Faculty").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
      />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        <FadeInView>
          {pageLoading ? <ScreenSkeleton cards={3} header={false} /> : null}
          {!pageLoading ? (
          <>
          <View className="flex-row gap-3">
            <StatCard label="Meeting Requests" value={home.pendingMeetings} tone="amber" />
            <StatCard label="Students" value={home.studentCount} />
          </View>

          <View className="mt-5 flex-row gap-3">
            <AppButton title="Show Meetings" onPress={() => router.push("/(faculty)/meetings")} className="flex-1" />
            <AppButton title="All Students" onPress={() => router.push("/(faculty)/students")} variant="secondary" className="flex-1" />
          </View>

          <View className={`mt-6 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Publish a Notice" subtitle="Students under your advising will see this update" />
            <AppInput label="Title" value={title} onChangeText={setTitle} placeholder="Meeting notice" />
            <PickerField label="Batch" value={batch} onChange={setBatch} options={batchOptions} />
            <AppInput label="Message" value={message} onChangeText={setMessage} placeholder="Write notice details" multiline />
            <AppButton title="Publish Notice" onPress={handlePublish} loading={loading} />
          </View>
          </>
          ) : null}
        </FadeInView>
      </ScrollView>
    </View>
  );
}
