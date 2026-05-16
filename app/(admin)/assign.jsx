import { useCallback, useMemo, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { assignAdvisor, getAdvisorAssignments, getFaculties, getStudents, replaceAdvisorStudents } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import { useAppTheme } from "../../src/context/AppThemeContext";
import useAutoRefresh from "../../src/hooks/useAutoRefresh";

export default function AdminAssign() {
  const [faculties, setFaculties] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [manageFaculty, setManageFaculty] = useState(null);
  const [manageStudents, setManageStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [assignmentMode, setAssignmentMode] = useState("new");
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors, isDark } = useAppTheme();

  const batches = useMemo(() => ["all", ...new Set(students.map((student) => student.batch).filter(Boolean))], [students]);
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesBatch = selectedBatch === "all" || student.batch === selectedBatch;
      const matchesMode = assignmentMode === "new" ? student.assignmentType !== "student" : Boolean(student.advisorUserId);
      const text = `${student.name} ${student.studentId} ${student.advisorName || ""}`.toLowerCase();
      return matchesBatch && matchesMode && text.includes(search.toLowerCase());
    });
  }, [assignmentMode, search, selectedBatch, students]);

  const newAssignableCount = useMemo(() => students.filter((student) => student.assignmentType !== "student").length, [students]);
  const assignedCount = useMemo(() => students.filter((student) => student.advisorUserId).length, [students]);

  const loadAssignments = useCallback(() => {
    return getAdvisorAssignments()
      .then((data) => {
        setFaculties(data.faculties || []);
        setStudents(data.students || []);
      })
      .catch(async () => {
        const [facultyData, studentData] = await Promise.all([getFaculties(), getStudents({})]);
        setFaculties(facultyData.faculties || []);
        setStudents((studentData.students || []).map((student) => ({
          ...student,
          advisorUserId: null,
          advisorName: null,
          advisorFacultyId: null,
          assignmentType: "none",
        })));
      })
      .finally(() => setPageLoading(false));
  }, []);

  useAutoRefresh(loadAssignments);

  const getStudentUserId = (student) => student.userId || student.studentUserId || student._id;

  const toggleStudent = (student) => {
    const id = getStudentUserId(student);
    setSelectedStudents((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const toggleManagedStudent = (student) => {
    const id = getStudentUserId(student);
    setManageStudents((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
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
      await loadAssignments();
      Alert.alert(assignmentMode === "new" ? "Assigned" : "Reassigned", "Selected students are now under this advisor.");
    } catch (error) {
      Alert.alert(assignmentMode === "new" ? "Assign failed" : "Reassign failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openManageModal = (faculty) => {
    setManageFaculty(faculty);
    setManageStudents(students.filter((student) => student.advisorUserId === faculty._id).map(getStudentUserId));
  };

  const handleSaveManagedStudents = async () => {
    if (!manageFaculty) return;

    try {
      setLoading(true);
      await replaceAdvisorStudents({ facultyUserId: manageFaculty._id, studentUserIds: manageStudents });
      setManageFaculty(null);
      await loadAssignments();
      Alert.alert("Updated", "Advisor student list has been updated.");
    } catch (error) {
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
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
            <SectionHeader title="Faculty Advisors" subtitle="Select an advisor, then assign new students or reassign existing students" />
            {faculties.map((faculty) => {
              const assignedCount = students.filter((student) => student.advisorUserId === faculty._id).length;
              return (
                <Pressable
                  key={faculty._id}
                  onPress={() => setSelectedFaculty(faculty)}
                  className={`mb-3 rounded-2xl border p-4 ${selectedFaculty?._id === faculty._id ? "border-teal-700 bg-teal-50" : `${colors.border} ${colors.card}`}`}
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1">
                      <Text className={`text-base font-bold ${selectedFaculty?._id === faculty._id && !isDark ? "text-teal-900" : colors.text}`}>{faculty.name}</Text>
                      <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.facultyId}</Text>
                      <Text className={`mt-1 text-sm ${colors.muted}`}>{assignedCount} assigned students</Text>
                    </View>
                    <AppButton title="Edit" onPress={() => openManageModal(faculty)} variant="light" className="w-24" />
                  </View>
                </Pressable>
              );
            })}

            <View className={`mt-4 rounded-2xl p-5 ${colors.card}`} style={{ elevation: 3 }}>
              <SectionHeader
                title={selectedFaculty ? `${assignmentMode === "new" ? "Assign" : "Reassign"} to ${selectedFaculty.name}` : "Assign Advisor"}
                subtitle={`${selectedStudents.length} students selected`}
              />
              <View className="mb-4 flex-row gap-2">
                <Pressable
                  onPress={() => {
                    setAssignmentMode("new");
                    setSelectedStudents([]);
                  }}
                  className={`flex-1 rounded-2xl px-4 py-3 ${assignmentMode === "new" ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`text-center font-semibold ${assignmentMode === "new" ? "text-white" : colors.text}`}>New Assign ({newAssignableCount})</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setAssignmentMode("reassign");
                    setSelectedStudents([]);
                  }}
                  className={`flex-1 rounded-2xl px-4 py-3 ${assignmentMode === "reassign" ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`text-center font-semibold ${assignmentMode === "reassign" ? "text-white" : colors.text}`}>Reassign ({assignedCount})</Text>
                </Pressable>
              </View>
              <AppInput label="Search" value={search} onChangeText={setSearch} placeholder="Student, ID, or current advisor" />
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
                const id = getStudentUserId(student);
                const selected = selectedStudents.includes(id);
                return (
                  <Pressable
                    key={student._id}
                    onPress={() => toggleStudent(student)}
                    className={`mb-3 rounded-2xl border p-4 ${selected ? "border-teal-700 bg-teal-50" : `${colors.border} ${colors.softCard}`}`}
                  >
                    <Text className={`font-bold ${selected && !isDark ? "text-teal-900" : colors.text}`}>{student.name}</Text>
                    <Text className={`mt-1 text-sm ${colors.muted}`}>{student.studentId} - {student.batch}</Text>
                    <Text className={`mt-1 text-sm ${colors.muted}`}>
                      {student.advisorName ? `${student.advisorName} (${student.assignmentType === "batch" ? "batch advisor" : "student advisor"})` : "No advisor assigned"}
                    </Text>
                  </Pressable>
                );
              })}
              {!filteredStudents.length ? (
                <Text className={`mb-4 text-center text-sm ${colors.muted}`}>
                  {assignmentMode === "new" ? "No students available for new assignment." : "No assigned students found."}
                </Text>
              ) : null}
              <AppButton title={assignmentMode === "new" ? "Assign Selected Students" : "Reassign Selected Students"} onPress={handleAssign} loading={loading} />
            </View>
          </>
        ) : null}
      </ScrollView>

      <Modal visible={Boolean(manageFaculty)} transparent animationType="slide" onRequestClose={() => setManageFaculty(null)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className={`max-h-[88%] rounded-t-3xl p-5 ${colors.card}`}>
            <View className="mb-3 flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <Text className={`text-lg font-bold ${colors.text}`}>Edit Assigned Students</Text>
                <Text className={`mt-1 text-sm ${colors.muted}`}>{manageFaculty?.name}</Text>
              </View>
              <AppButton title="Close" onPress={() => setManageFaculty(null)} variant="light" className="w-24" />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {students.map((student) => {
                const id = getStudentUserId(student);
                const selected = manageStudents.includes(id);
                return (
                  <Pressable
                    key={student._id}
                    onPress={() => toggleManagedStudent(student)}
                    className={`mb-3 rounded-2xl border p-4 ${selected ? "border-teal-700 bg-teal-50" : `${colors.border} ${colors.softCard}`}`}
                  >
                    <Text className={`font-bold ${selected && !isDark ? "text-teal-900" : colors.text}`}>{student.name}</Text>
                    <Text className={`mt-1 text-sm ${colors.muted}`}>{student.studentId} - {student.batch}</Text>
                    <Text className={`mt-1 text-sm ${colors.muted}`}>{student.advisorName || "No advisor assigned"}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <AppButton title="Save Assigned Students" onPress={handleSaveManagedStudents} loading={loading} className="mt-2" />
          </View>
        </View>
      </Modal>
    </View>
  );
}
