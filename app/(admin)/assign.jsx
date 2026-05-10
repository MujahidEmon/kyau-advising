import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { assignAdvisor, getFaculties, getStudents } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function AdminAssign() {
  const [faculties, setFaculties] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors, isDark } = useAppTheme();

  const batches = useMemo(() => ["all", ...new Set(students.map((student) => student.batch).filter(Boolean))], [students]);
  const filteredStudents = selectedBatch === "all" ? students : students.filter((student) => student.batch === selectedBatch);

  useEffect(() => {
    Promise.all([
      getFaculties().then((data) => setFaculties(data.faculties || [])).catch(() => {}),
      getStudents({}).then((data) => setStudents(data.students || [])).catch(() => {}),
    ]).finally(() => setPageLoading(false));
  }, []);

  const toggleStudent = (student) => {
    const id = student.userId || student.studentUserId || student._id;
    setSelectedStudents((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const handleAssign = async () => {
    if (!selectedFaculty || selectedStudents.length === 0) {
      Alert.alert("Selection required", "Please select a faculty member and at least one student.");
      return;
    }

    try {
      setLoading(true);
      await assignAdvisor({ facultyUserId: selectedFaculty._id, studentUserIds: selectedStudents });
      setSelectedStudents([]);
      Alert.alert("Assigned", "Selected students are now under this advisor.");
    } catch (error) {
      Alert.alert("Assign failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Assign Advisor" subtitle="Super Admin Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        {pageLoading ? <ScreenSkeleton cards={5} /> : null}
        {!pageLoading ? (
        <>
        <SectionHeader title="Faculty Members" subtitle="Tap a faculty member to assign students" />
        {faculties.map((faculty) => (
          <Pressable
            key={faculty._id}
            onPress={() => setSelectedFaculty(faculty)}
            className={`mb-3 rounded-2xl border p-4 ${selectedFaculty?._id === faculty._id ? "border-teal-700 bg-teal-50" : `${colors.border} ${colors.card}`}`}
          >
            <Text className={`text-base font-bold ${selectedFaculty?._id === faculty._id && !isDark ? "text-teal-900" : colors.text}`}>{faculty.name}</Text>
            <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.facultyId}</Text>
          </Pressable>
        ))}

        {selectedFaculty ? (
          <View className={`mt-4 rounded-2xl p-5 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title={`Assign to ${selectedFaculty.name}`} subtitle={`${selectedStudents.length} students selected`} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <View className="flex-row gap-2">
                {batches.map((batch) => (
                  <Pressable
                    key={batch}
                    onPress={() => setSelectedBatch(batch)}
                    className={`rounded-2xl px-4 py-3 ${selectedBatch === batch ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                  >
                    <Text className={`font-semibold ${selectedBatch === batch ? "text-white" : colors.text}`}>{batch === "all" ? "All" : batch}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            {filteredStudents.map((student) => {
              const id = student.userId || student.studentUserId || student._id;
              const selected = selectedStudents.includes(id);
              return (
                <Pressable
                  key={student._id}
                  onPress={() => toggleStudent(student)}
                  className={`mb-3 rounded-2xl border p-4 ${selected ? "border-teal-700 bg-teal-50" : `${colors.border} ${colors.softCard}`}`}
                >
                  <Text className={`font-bold ${selected && !isDark ? "text-teal-900" : colors.text}`}>{student.name}</Text>
                  <Text className={`mt-1 text-sm ${colors.muted}`}>{student.studentId} • {student.batch}</Text>
                </Pressable>
              );
            })}
            <AppButton title="Assign Selected Students" onPress={handleAssign} loading={loading} />
          </View>
        ) : null}
        </>
        ) : null}
      </ScrollView>
    </View>
  );
}
