import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { getAssignedStudents } from "../../src/api/facultyApi";
import AppInput from "../../src/components/common/AppInput";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { SkeletonCard } from "../../src/components/common/Skeleton";
import StudentCard from "../../src/components/cards/StudentCard";
import { useAppTheme } from "../../src/context/AppThemeContext";
import useAutoRefresh from "../../src/hooks/useAutoRefresh";

export default function FacultyStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("all");
  const [loading, setLoading] = useState(true);
  const { colors, isDark } = useAppTheme();

  const batches = useMemo(() => ["all", ...new Set(students.map((student) => student.batch))], [students]);

  const loadStudents = useCallback(() => {
    return getAssignedStudents({})
      .then((data) => setStudents(data.students || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useAutoRefresh(loadStudents);

  const filteredStudents = useMemo(() => students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.studentId.toLowerCase().includes(search.toLowerCase());
    const matchesBatch = batch === "all" || student.batch === batch;
    return matchesSearch && matchesBatch;
  }), [batch, search, students]);

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="All Students" subtitle="Faculty Portal" compact />
      <FlatList
        data={filteredStudents}
        keyExtractor={(student) => student._id}
        contentContainerClassName="px-4 pb-28 pt-4"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        ListHeaderComponent={
          <>
        <View className="mt-5">
          <AppInput label="Search" value={search} onChangeText={setSearch} placeholder="Student name or ID" />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
          <View className="flex-row gap-2">
            {batches.map((item) => (
              <Pressable
                key={item}
                onPress={() => setBatch(item)}
                className={`rounded-2xl px-4 py-3 ${batch === item ? "bg-teal-700" : isDark ? "border border-slate-700 bg-slate-800" : "border border-slate-200 bg-slate-200"}`}
              >
                <Text className={`text-sm font-semibold ${batch === item ? "text-white" : colors.muted}`}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <SectionHeader title={`${filteredStudents.length} Students`} />
        {loading ? (
          <View className="mt-3">
            <SkeletonCard lines={3} avatar />
            <SkeletonCard lines={3} avatar />
            <SkeletonCard lines={3} avatar />
          </View>
        ) : null}
          </>
        }
        renderItem={({ item }) => (loading ? null : <StudentCard student={item} />)}
      />
    </View>
  );
}
