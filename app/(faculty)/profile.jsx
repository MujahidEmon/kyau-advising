import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { getFacultyProfile, updateFacultyProfile } from "../../src/api/facultyApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import AvatarBadge from "../../src/components/common/AvatarBadge";
import InfoRow from "../../src/components/common/InfoRow";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/context/AppThemeContext";

export default function FacultyProfile() {
  const { user, logout } = useAuth();
  const { colors, isDark } = useAppTheme();
  const fallback = useMemo(
    () => ({ name: user?.name || "", facultyId: user?.facultyId || "" }),
    [user?.facultyId, user?.name]
  );
  const [profile, setProfile] = useState(fallback);
  const [form, setForm] = useState(fallback);
  const [editing, setEditing] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getFacultyProfile()
      .then((data) => {
        const nextProfile = { ...fallback, ...data.profile };
        setProfile(nextProfile);
        setForm(nextProfile);
      })
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, [fallback]);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.name || !form.email || !form.phone) {
      Alert.alert("Required fields", "Name, email, and phone are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        designation: form.designation,
        department: form.department,
        photo: form.photo,
      };
      const data = await updateFacultyProfile(payload);
      const nextProfile = { ...form, ...data.profile };
      setProfile(nextProfile);
      setForm(nextProfile);
      setEditing(false);
      Alert.alert("Profile updated", "Faculty profile has been saved.");
    } catch (error) {
      Alert.alert("Update failed", error.response?.data?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader title="Profile" subtitle="Faculty Portal" compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-4">
        {pageLoading ? <ScreenSkeleton cards={4} /> : null}
        {!pageLoading ? (
        <>
        <View className="flex-row items-start justify-end">
          <Pressable
            onPress={() => setEditing((value) => !value)}
            className={`h-11 w-11 items-center justify-center rounded-full ${isDark ? "bg-slate-800" : "bg-teal-50"}`}
          >
            <Ionicons name={editing ? "close-outline" : "create-outline"} size={22} color="#0f766e" />
          </Pressable>
        </View>

        <View className={`mt-4 rounded-2xl p-6 ${colors.card}`} style={{ elevation: 3 }}>
          <SectionHeader title="Faculty Info" />
          <View className="mb-5 items-center">
            <AvatarBadge initials={profile.name?.charAt(0) || "F"} size="lg" />
            <Text className={`mt-4 text-center text-xl font-bold ${colors.text}`}>{profile.name}</Text>
            <Text className={`text-center text-sm ${colors.muted}`}>{profile.facultyId}</Text>
          </View>

          {editing ? (
            <View>
              <AppInput label="Name" value={form.name} onChangeText={(value) => updateForm("name", value)} icon="person-outline" />
              <AppInput label="Email" value={form.email} onChangeText={(value) => updateForm("email", value)} icon="mail-outline" keyboardType="email-address" />
              <AppInput label="Phone" value={form.phone} onChangeText={(value) => updateForm("phone", value)} icon="call-outline" keyboardType="phone-pad" />
              <AppInput label="Designation" value={form.designation} onChangeText={(value) => updateForm("designation", value)} icon="ribbon-outline" />
              <AppInput label="Department" value={form.department} onChangeText={(value) => updateForm("department", value)} icon="school-outline" />
              <View className="mt-2 flex-row gap-3">
                <AppButton title="Cancel" onPress={() => { setForm(profile); setEditing(false); }} variant="light" className="flex-1" />
                <AppButton title="Save" onPress={handleSave} loading={saving} className="flex-1" />
              </View>
            </View>
          ) : (
            <View>
              <InfoRow label="Name" value={profile.name} />
              <InfoRow label="Faculty ID" value={profile.facultyId} />
              <InfoRow label="Phone" value={profile.phone} />
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="Designation" value={profile.designation} />
              <InfoRow label="Department" value={profile.department} />
            </View>
          )}
        </View>

        <AppButton title="Logout" onPress={logout} variant="secondary" className="mt-5" />
        </>
        ) : null}
      </ScrollView>
    </View>
  );
}
