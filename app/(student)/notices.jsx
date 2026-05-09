import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { getStudentNotices } from "../../src/api/studentApi";
import PortalHeader from "../../src/components/common/PortalHeader";
import NoticeCard from "../../src/components/cards/NoticeCard";
import StateMessage from "../../src/components/common/StateMessage";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { demoNotices } from "../../src/data/demoData";

export default function StudentNotices() {
  const { colors } = useAppTheme();
  const [notices, setNotices] = useState(demoNotices);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentNotices()
      .then((data) => setNotices(data.notices || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-5">
        <Text className={`text-2xl font-bold ${colors.text}`}>Notices</Text>
        <Text className={`mt-1 text-sm ${colors.muted}`}>Recent advisor updates and batch notices.</Text>
        <View className="mt-5">
          {loading ? <StateMessage loading /> : null}
          {!loading && notices.length === 0 ? <StateMessage empty message="Your advisor notices will appear here." /> : null}
          {notices.map((notice) => (
            <NoticeCard key={notice._id} notice={notice} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
