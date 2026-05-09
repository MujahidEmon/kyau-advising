import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import AvatarBadge from "../../src/components/common/AvatarBadge";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { useAuth } from "../../src/context/AuthContext";
import { demoStudents } from "../../src/data/demoData";
import { getStudentHome, getStudentProfile, updateStudentProfile } from "../../src/api/studentApi";
import { useAppTheme } from "../../src/context/AppThemeContext";

function InfoTile({ icon, label, value, textClass, mutedClass, color = "#ccfbf1", iconColor = "#0f766e" }) {
  return (
    <View className="mb-5 flex-row items-start">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: color }}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View className="flex-1" style={{ minWidth: 0 }}>
        <Text className={`text-xs ${mutedClass}`}>{label}</Text>
        <Text className={`text-sm font-bold leading-5 ${textClass}`} style={{ flexShrink: 1 }}>
          {value || "Not added"}
        </Text>
      </View>
    </View>
  );
}

export default function StudentProfile() {
  const { user, logout } = useAuth();
  const { colors, isDark } = useAppTheme();
  const [profile, setProfile] = useState({
    ...demoStudents[0],
    name: user?.name || demoStudents[0].name,
    studentId: user?.studentId || demoStudents[0].studentId,
  });
  const [form, setForm] = useState(profile);
  const [advisor, setAdvisor] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getStudentProfile()
      .then((data) => {
        const nextProfile = {
          ...demoStudents[0],
          name: user?.name || demoStudents[0].name,
          studentId: user?.studentId || demoStudents[0].studentId,
          ...data.profile,
        };
        setProfile(nextProfile);
        setForm(nextProfile);
      })
      .catch(() => { });

    getStudentHome()
      .then((data) => setAdvisor(data.advisor))
      .catch(() => {});
  }, [user?.name, user?.studentId]);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
  };

  const handleSave = async () => {
    if (!form.name || !form.email || !form.phone) {
      Alert.alert("Required fields", "Name, email, and phone number are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        guardianPhone: form.guardianPhone,
        bloodGroup: form.bloodGroup,
        photo: form.photo,
      };
      const data = await updateStudentProfile(payload);
      const nextProfile = { ...form, ...data.profile };
      setProfile(nextProfile);
      setForm(nextProfile);
      setEditing(false);
      Alert.alert("Profile updated", "Your profile information has been saved.");
    } catch (error) {
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const pickProfilePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow photo access to upload your profile image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: false,
    });

    if (result.canceled || !result.assets?.length) return;

    try {
      const asset = result.assets[0];
      const optimized = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 480, height: 480 } }],
        {
          compress: 0.45,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        }
      );

      if (!optimized.base64) {
        Alert.alert("Image error", "Could not prepare this image. Please try another photo.");
        return;
      }

      updateForm("photo", `data:image/jpeg;base64,${optimized.base64}`);
    } catch (_error) {
      Alert.alert("Image upload failed", "Please choose a smaller image and try again.");
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader compact />
      <ScrollView contentContainerClassName="px-3 pb-28 pt-0">
        {/* <View className="flex-row gap-3"> */}
        {/* <View className={`w-32 items-center rounded-2xl px-3 py-6 ${colors.card}`} style={{ elevation: 2 }}>
            {profile.photo ? (
              <Image source={{ uri: profile.photo }} className="h-32 w-32 rounded-full" />
            ) : (
              <AvatarBadge initials="AR" size="lg" />
            )}
            <Text className={`mt-5 text-center text-lg font-bold ${isDark ? "text-white" : "text-slate-950"}`}>{profile.name}</Text>
            <Text className={`text-center text-sm ${isDark ? "text-slate-300" : "text-slate-700"}`}>{profile.studentId}</Text>
          </View> */}

        <View className={`flex-1 rounded-2xl p-5 ${colors.card}`} style={{ elevation: 2 }}>
          <View className="mb-4 flex-row items-center justify-between">
            <SectionHeader title="Personal Information" />
            <Pressable
              onPress={() => setEditing((value) => !value)}
              className="h-10 w-10 items-center justify-center rounded-full bg-teal-50"
            >
              <Ionicons name={editing ? "close-outline" : "create-outline"} size={22} color="#0f766e" />
            </Pressable>
          </View>

          
          <View className={`items-center rounded-2xl px-3 py-6 `} >
            {profile.photo ? (
              <Image source={{ uri: profile.photo }} className="h-32 w-32 rounded-full" />
            ) : (
              <AvatarBadge initials="P" size="lg" />
            )}
            <Text className={`mt-5 text-center text-lg font-bold ${isDark ? "text-white" : "text-slate-950"}`}>{profile.name}</Text>
            <Text className={`text-center text-sm ${isDark ? "text-slate-300" : "text-slate-700"}`}>{profile.studentId}</Text>
          </View>

          {editing ? (
            <View>
              <View className="mb-5 items-center">
                {form.photo ? (
                  <Image source={{ uri: form.photo }} className="h-28 w-28 rounded-full" />
                ) : (
                  <AvatarBadge initials="AR" size="lg" />
                )}
                <Pressable
                  onPress={pickProfilePhoto}
                  className="mt-3 flex-row items-center rounded-xl bg-teal-800 px-4 py-3"
                >
                  <Ionicons name="image-outline" size={18} color="#ffffff" />
                  <Text className="ml-2 text-sm font-bold text-white">Upload Image</Text>
                </Pressable>
              </View>
              <AppInput label="Name" value={form.name} onChangeText={(value) => updateForm("name", value)} icon="person-outline" />
              <AppInput label="Email" value={form.email} onChangeText={(value) => updateForm("email", value)} icon="mail-outline" keyboardType="email-address" />
              <AppInput label="Phone" value={form.phone} onChangeText={(value) => updateForm("phone", value)} icon="call-outline" keyboardType="phone-pad" />
              <AppInput label="Guardian Number" value={form.guardianPhone} onChangeText={(value) => updateForm("guardianPhone", value)} icon="people-outline" keyboardType="phone-pad" />
              <AppInput label="Blood Group" value={form.bloodGroup} onChangeText={(value) => updateForm("bloodGroup", value)} icon="water-outline" />
              <View className="mt-2 flex-row gap-3">
                <AppButton title="Cancel" onPress={handleCancel} variant="light" className="flex-1" />
                <AppButton title="Save" onPress={handleSave} loading={saving} className="flex-1" />
              </View>
            </View>
          ) : (
            <View>
              <InfoTile icon="mail-outline" label="Email" value={profile.email} textClass={colors.text} mutedClass={colors.muted} />
              <InfoTile icon="call-outline" label="Phone" value={profile.phone} textClass={colors.text} mutedClass={colors.muted} />
              <InfoTile icon="people-outline" label="Guardian Number" value={profile.guardianPhone} textClass={colors.text} mutedClass={colors.muted} color="#f3e8ff" iconColor="#9333ea" />
              <InfoTile icon="water-outline" label="Blood Group" value={profile.bloodGroup} textClass={colors.text} mutedClass={colors.muted} color="#ffe4e6" iconColor="#e11d48" />
              <InfoTile icon="school-outline" label="Department" value="Computer Science & Engineering" textClass={colors.text} mutedClass={colors.muted} color="#cffafe" iconColor="#0891b2" />
              <InfoTile icon="book-outline" label="Batch" value={profile.batch || "Spring 2021"} textClass={colors.text} mutedClass={colors.muted} color="#ffedd5" iconColor="#f97316" />
              <InfoTile icon="people-outline" label="Current Semester" value={`${profile.currentSemester || "8th"} Semester`} textClass={colors.text} mutedClass={colors.muted} color="#f3e8ff" iconColor="#9333ea" />
              <InfoTile icon="school-outline" label="CGPA" value="3.67" textClass={colors.text} mutedClass={colors.muted} color="#ffe4e6" iconColor="#e11d48" />
            </View>
          )}

          <View className={`mt-2 border-t pt-5 ${colors.border}`}>
            <View className="mb-4 flex-row items-center">
              <Ionicons name="person-outline" size={18} color={isDark ? "#ffffff" : "#0f172a"} />
              <Text className={`ml-3 flex-1 text-xl font-bold ${colors.text}`}>Academic Advisor</Text>
            </View>
            <View className={`rounded-xl p-4 ${colors.softCard}`}>
              <Text className={`text-base font-bold ${colors.text}`} style={{ flexShrink: 1 }}>{advisor?.name || "Advisor not assigned"}</Text>
              <Text className={`mt-3 text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>{advisor?.designation || "Designation not added"}</Text>
              <Text className={`mt-3 text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>{advisor?.department || "Department not added"}</Text>
              <Text className={`mt-3 text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>{advisor?.email || "Email not added"}</Text>
              <Text className={`mt-3 text-sm ${colors.muted}`} style={{ flexShrink: 1 }}>{advisor?.phone || "Phone not added"}</Text>
            </View>
          </View>
        </View>
        {/* </View> */}

        <AppButton title="Logout" onPress={logout} variant="secondary" className="mt-5" />
      </ScrollView>
    </View>
  );
}
