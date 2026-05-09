import { useState } from "react";
import { Alert, ScrollView, Switch, Text, View } from "react-native";
import { createFaculty, createStudent, promoteSemester, updateResultWindow } from "../../src/api/adminApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function AdminManage() {
  const { logout } = useAuth();
  const [facultyName, setFacultyName] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [facultyPhone, setFacultyPhone] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentBatch, setStudentBatch] = useState("CSE-14");
  const [promotionBatch, setPromotionBatch] = useState("CSE-24");
  const [resultWindowOpen, setResultWindowOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { colors } = useAppTheme();

  const handleCreateFaculty = async () => {
    if (!facultyName || !facultyId || !facultyEmail) {
      Alert.alert("Faculty information required", "Name, faculty ID, and email are required.");
      return;
    }

    try {
      setLoading(true);
      await createFaculty({ name: facultyName, facultyId, email: facultyEmail, phone: facultyPhone });
      setFacultyName("");
      setFacultyId("");
      setFacultyEmail("");
      setFacultyPhone("");
      Alert.alert("Faculty created", "Static password has been assigned.");
    } catch (error) {
      Alert.alert("Create failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async () => {
    if (!studentName || !studentId || !studentEmail || !studentBatch) {
      Alert.alert("Student information required", "Name, student ID, email, and batch are required.");
      return;
    }

    try {
      setLoading(true);
      await createStudent({
        name: studentName,
        studentId,
        email: studentEmail,
        phone: studentPhone,
        batch: studentBatch,
      });
      setStudentName("");
      setStudentId("");
      setStudentEmail("");
      setStudentPhone("");
      Alert.alert("Student created", "Static password has been assigned.");
    } catch (error) {
      Alert.alert("Create failed", error.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePromotion = async () => {
    if (!promotionBatch) {
      Alert.alert("Batch required", "Please enter batch name.");
      return;
    }

    try {
      await promoteSemester({ batch: promotionBatch });
      Alert.alert("Updated", "Students have been promoted to the next semester.");
    } catch (error) {
      Alert.alert("Promotion failed", error.response?.data?.message || "Please try again.");
    }
  };

  const handleResultWindow = async (value) => {
    setResultWindowOpen(value);

    try {
      await updateResultWindow({ isOpen: value });
    } catch (error) {
      setResultWindowOpen(!value);
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Modify" subtitle="Super Admin Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        <View className={`mt-4 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <SectionHeader title="Create Faculty" subtitle="Faculty receives a static first-login password" />
          <AppInput label="Name" value={facultyName} onChangeText={setFacultyName} placeholder="Faculty name" />
          <AppInput label="Faculty ID" value={facultyId} onChangeText={setFacultyId} placeholder="FAC-1002" />
          <AppInput label="Email" value={facultyEmail} onChangeText={setFacultyEmail} placeholder="faculty@kyau.edu.bd" keyboardType="email-address" />
          <AppInput label="Phone" value={facultyPhone} onChangeText={setFacultyPhone} placeholder="01700000000" keyboardType="phone-pad" />
          <AppButton title="Create Faculty" onPress={handleCreateFaculty} loading={loading} />
        </View>

        <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <SectionHeader title="Create Student" subtitle="Student receives a static first-login password" />
          <AppInput label="Name" value={studentName} onChangeText={setStudentName} placeholder="Student name" />
          <AppInput label="Student ID" value={studentId} onChangeText={setStudentId} placeholder="0622220105101038" />
          <AppInput label="Email" value={studentEmail} onChangeText={setStudentEmail} placeholder="student@kyau.edu.bd" keyboardType="email-address" />
          <AppInput label="Phone" value={studentPhone} onChangeText={setStudentPhone} placeholder="01800000000" keyboardType="phone-pad" />
          <AppInput label="Batch" value={studentBatch} onChangeText={setStudentBatch} placeholder="CSE-14" />
          <AppButton title="Create Student" onPress={handleCreateStudent} loading={loading} />
        </View>

        <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <SectionHeader title="Semester Promotion" subtitle="Promote all students in a batch after semester completion" />
          <AppInput label="Batch" value={promotionBatch} onChangeText={setPromotionBatch} placeholder="CSE-24" />
          <AppButton title="Promote Semester" onPress={handlePromotion} variant="secondary" />
        </View>

        <View className={`mt-5 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-4">
              <Text className={`text-lg font-bold ${colors.text}`}>Result Upload Window</Text>
              <Text className={`mt-1 text-sm ${colors.muted}`}>Students can upload results only when this is open.</Text>
            </View>
            <Switch value={resultWindowOpen} onValueChange={handleResultWindow} />
          </View>
        </View>

        <AppButton title="Logout" onPress={logout} variant="secondary" className="mt-5" />
      </ScrollView>
    </View>
  );
}
