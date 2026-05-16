import { memo, useCallback, useMemo, useState } from "react";
import { Alert, FlatList, Modal, ScrollView, Text, View } from "react-native";
import { createStudent, getStudents, promoteSemester, updateStudent, updateStudentAccess } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import PickerField from "../../src/components/common/PickerField";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import { useAppTheme } from "../../src/context/AppThemeContext";
import useAutoRefresh from "../../src/hooks/useAutoRefresh";
import { batchOptions, semesterOptions } from "../../src/utils/pickerOptions";

const StudentRow = memo(function StudentRow({ student, colors, onEdit, onAccess }) {
  return (
    <View className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`}>
      <Text className={`text-base font-bold ${colors.text}`} numberOfLines={2}>
        {student.name}
      </Text>
      <Text className={`mt-1 text-sm ${colors.muted}`} numberOfLines={2}>
        {student.studentId} - {student.batch}
      </Text>
      <Text className={`mt-1 text-sm ${colors.muted}`} numberOfLines={2}>
        {student.isPassed ? "Passed Student" : `${student.currentSemester || 1} Semester`}
      </Text>
      <View className="mt-4 flex-row gap-2">
        <AppButton title="Edit" onPress={() => onEdit(student)} variant="light" className="flex-1" />
        <AppButton title="Result" onPress={() => onAccess(student, true, false)} className="flex-1" />
        <AppButton title="Course" onPress={() => onAccess(student, false, true)} variant="secondary" className="flex-1" />
      </View>
    </View>
  );
});

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [form, setForm] = useState({ name: "", studentId: "", email: "", phone: "", batch: "CSE-14", currentSemester: "1st Semester" });
  const [formOpen, setFormOpen] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors } = useAppTheme();

  const filtered = useMemo(() => students.filter((student) => {
    const matchesBatch = batch === "all" || student.batch === batch;
    const text = `${student.name} ${student.studentId}`.toLowerCase();
    return matchesBatch && text.includes(search.toLowerCase());
  }), [batch, search, students]);

  const loadStudents = useCallback(() => {
    return getStudents({})
      .then((data) => setStudents(data.students || []))
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, []);

  useAutoRefresh(loadStudents);

  const resetForm = () => {
    setSelectedStudent(null);
    setForm({ name: "", studentId: "", email: "", phone: "", batch: "CSE-14", currentSemester: "1st Semester" });
    setFormOpen(false);
  };

  const handleSave = async () => {
    if (!form.name || !form.studentId || !form.email || !form.batch) {
      Alert.alert("Student information required", "Name, student ID, email, and batch are required.");
      return;
    }

    try {
      setLoading(true);
      const semesterNumber = Number(form.currentSemester?.[0] || 1);
      if (selectedStudent) {
        await updateStudent(selectedStudent._id, { ...form, currentSemester: semesterNumber });
      } else {
        await createStudent({ ...form, currentSemester: semesterNumber });
      }
      resetForm();
      loadStudents();
      Alert.alert("Saved", "Student information has been saved.");
    } catch (error) {
      Alert.alert("Save failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccess = async (student, resultUploadOpen, courseUploadOpen) => {
    try {
      await updateStudentAccess({ studentUserId: student.userId, resultUploadOpen, courseUploadOpen });
      Alert.alert("Access updated", "Selected student upload permission has been updated.");
    } catch (error) {
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    }
  };

  const handleEdit = useCallback((student) => {
    setSelectedStudent(student);
    setForm({
      name: student.name || "",
      studentId: student.studentId || "",
      email: student.email || "",
      phone: student.phone || "",
      batch: student.batch || "CSE-14",
      currentSemester: semesterOptions[Math.max(0, Number(student.currentSemester || 1) - 1)]?.value || "1st Semester",
    });
    setFormOpen(true);
  }, []);

  const handleAdd = () => {
    setSelectedStudent(null);
    setForm({ name: "", studentId: "", email: "", phone: "", batch: "CSE-14", currentSemester: "1st Semester" });
    setFormOpen(true);
  };

  const handlePromote = async () => {
    if (batch === "all") {
      Alert.alert("Select batch", "Please select a specific batch before semester promotion.");
      return;
    }
    try {
      await promoteSemester({ batch });
      loadStudents();
      Alert.alert("Promoted", "Senior students will be marked as passed after completing 8th semester.");
    } catch (error) {
      Alert.alert("Promotion failed", error.response?.data?.message || "Please try again.");
    }
  };

  const renderStudent = useCallback(
    ({ item }) => <StudentRow student={item} colors={colors} onEdit={handleEdit} onAccess={handleAccess} />,
    [colors, handleEdit]
  );

  const listHeader = (
    <>
      {pageLoading ? <ScreenSkeleton cards={5} /> : null}
      {!pageLoading ? (
      <>
        <AppInput label="Search" value={search} onChangeText={setSearch} placeholder="Search by name or student ID" />
        <PickerField label="Batch" value={batch} onChange={setBatch} options={batchOptions} />
        <View className="mb-5 flex-row gap-3">
          <AppButton title="Add Student" onPress={handleAdd} className="flex-1" />
          <AppButton title="Promote Batch" onPress={handlePromote} variant="secondary" className="flex-1" />
        </View>

        <View className="mt-5">
          <SectionHeader title={`${filtered.length} Students`} subtitle="Open result/course upload for a specific student when they make mistakes" />
        </View>
      </>
      ) : null}
    </>
  );

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Modify Students" subtitle="Super Admin Portal" compact />
      <FlatList
        data={pageLoading ? [] : filtered}
        keyExtractor={(student) => student._id || student.userId || student.studentId}
        renderItem={renderStudent}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={!pageLoading ? <Text className={`px-4 pb-8 text-center text-sm ${colors.muted}`}>No students found.</Text> : null}
        contentContainerClassName="px-4 pb-28 pt-4"
        keyboardShouldPersistTaps="handled"
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews
      />
      <Modal visible={formOpen} transparent animationType="slide" onRequestClose={resetForm}>
        <View className="flex-1 justify-end bg-black/40">
          <View className={`max-h-[88%] rounded-t-3xl p-5 ${colors.card}`}>
            <View className="mb-3 flex-row items-center justify-between gap-3">
              <Text className={`flex-1 text-lg font-bold ${colors.text}`}>{selectedStudent ? "Edit Student" : "Add Student"}</Text>
              <AppButton title="Close" onPress={resetForm} variant="light" className="w-24" />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <AppInput label="Name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} placeholder="Student name" />
              <AppInput label="Student ID" value={form.studentId} onChangeText={(value) => setForm((current) => ({ ...current, studentId: value }))} placeholder="0622220105101038" />
              <AppInput label="Email" value={form.email} onChangeText={(value) => setForm((current) => ({ ...current, email: value }))} placeholder="student@kyau.edu.bd" keyboardType="email-address" />
              <AppInput label="Phone" value={form.phone} onChangeText={(value) => setForm((current) => ({ ...current, phone: value }))} placeholder="01800000000" keyboardType="phone-pad" />
              <PickerField label="Student Batch" value={form.batch} onChange={(value) => setForm((current) => ({ ...current, batch: value }))} options={batchOptions.filter((item) => item.value !== "all")} />
              <PickerField label="Current Semester" value={form.currentSemester} onChange={(value) => setForm((current) => ({ ...current, currentSemester: value }))} options={semesterOptions} />
              <View className="flex-row gap-3">
                <AppButton title="Cancel" onPress={resetForm} variant="light" className="flex-1" />
                <AppButton title={selectedStudent ? "Update Student" : "Add Student"} onPress={handleSave} loading={loading} className="flex-1" />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
