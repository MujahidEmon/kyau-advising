import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { approveFacultyPasswordReset, createFaculty, getFaculties, getFacultyPasswordResetRequests, removeFaculty, updateFaculty } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { demoFaculty } from "../../src/data/demoData";

export default function AdminFaculty() {
  const [faculties, setFaculties] = useState(demoFaculty);
  const [resetRequests, setResetRequests] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", facultyId: "", email: "", phone: "" });
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors } = useAppTheme();

  const loadFaculties = () => getFaculties().then((data) => setFaculties(data.faculties || [])).catch(() => {});
  const loadResetRequests = () => getFacultyPasswordResetRequests().then((data) => setResetRequests(data.requests || [])).catch(() => {});

  useEffect(() => {
    Promise.all([loadFaculties(), loadResetRequests()]).finally(() => setPageLoading(false));
  }, []);

  const resetForm = () => {
    setEditing(null);
    setForm({ name: "", facultyId: "", email: "", phone: "" });
  };

  const handleSave = async () => {
    if (!form.name || !form.facultyId || !form.email) {
      Alert.alert("Faculty information required", "Name, faculty ID, and email are required.");
      return;
    }

    try {
      setLoading(true);
      if (editing) {
        await updateFaculty(editing._id, form);
      } else {
        await createFaculty(form);
      }
      resetForm();
      loadFaculties();
      Alert.alert("Saved", "Faculty member has been saved.");
    } catch (error) {
      Alert.alert("Save failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (faculty) => {
    try {
      await removeFaculty(faculty._id);
      setFaculties((current) => current.filter((item) => item._id !== faculty._id));
    } catch (error) {
      Alert.alert("Remove failed", error.response?.data?.message || "Please try again.");
    }
  };

  const handleApproveReset = async (request) => {
    try {
      await approveFacultyPasswordReset(request._id);
      setResetRequests((current) => current.filter((item) => item._id !== request._id));
      Alert.alert("Approved", "Faculty member can now set a new password from the login screen.");
    } catch (error) {
      Alert.alert("Approval failed", error.response?.data?.message || "Please try again.");
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Modify Faculty" subtitle="Super Admin Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        {pageLoading ? <ScreenSkeleton cards={4} /> : null}
        {!pageLoading ? (
        <>
        {resetRequests.length ? (
          <View className={`mb-5 rounded-2xl p-5 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Password Reset Requests" subtitle="Approve faculty requests before they set a new password" />
            {resetRequests.map((request) => (
              <View key={request._id} className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.softCard}`}>
                <Text className={`font-bold ${colors.text}`}>{request.requesterName}</Text>
                <Text className={`mt-1 text-sm ${colors.muted}`}>{request.loginId}</Text>
                <Text className={`mt-2 text-sm ${colors.muted}`}>{request.note || "Password reset requested"}</Text>
                <AppButton title="Approve Password Reset" onPress={() => handleApproveReset(request)} className="mt-4" />
              </View>
            ))}
          </View>
        ) : null}
        <View className={`rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <SectionHeader title={editing ? "Edit Faculty Member" : "Add Faculty Member"} />
          <AppInput label="Name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} placeholder="Faculty name" />
          <AppInput label="Faculty ID" value={form.facultyId} onChangeText={(value) => setForm((current) => ({ ...current, facultyId: value }))} placeholder="FAC-1002" />
          <AppInput label="Email" value={form.email} onChangeText={(value) => setForm((current) => ({ ...current, email: value }))} placeholder="faculty@kyau.edu.bd" keyboardType="email-address" />
          <AppInput label="Phone" value={form.phone} onChangeText={(value) => setForm((current) => ({ ...current, phone: value }))} placeholder="01700000000" keyboardType="phone-pad" />
          <View className="flex-row gap-3">
            {editing ? <AppButton title="Cancel" onPress={resetForm} variant="light" className="flex-1" /> : null}
            <AppButton title={editing ? "Update Faculty" : "Add Faculty"} onPress={handleSave} loading={loading} className="flex-1" />
          </View>
        </View>

        <View className="mt-5">
          <SectionHeader title="Faculty Members" />
          {faculties.map((faculty) => (
            <View key={faculty._id} className={`mb-3 rounded-2xl border p-4 ${colors.border} ${colors.card}`}>
              <Text className={`text-base font-bold ${colors.text}`}>{faculty.name}</Text>
              <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.facultyId}</Text>
              <Text className={`mt-1 text-sm ${colors.muted}`}>{faculty.email}</Text>
              <View className="mt-4 flex-row gap-3">
                <AppButton title="Edit" onPress={() => { setEditing(faculty); setForm({ name: faculty.name || "", facultyId: faculty.facultyId || "", email: faculty.email || "", phone: faculty.phone || "" }); }} variant="light" className="flex-1" />
                <AppButton title="Remove" onPress={() => handleRemove(faculty)} variant="danger" className="flex-1" />
              </View>
            </View>
          ))}
        </View>
        </>
        ) : null}
      </ScrollView>
    </View>
  );
}
