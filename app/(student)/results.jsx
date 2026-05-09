import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { getStudentResults, uploadStudentResult } from "../../src/api/studentApi";
import AppButton from "../../src/components/common/AppButton";
import AppInput from "../../src/components/common/AppInput";
import FadeInView from "../../src/components/common/FadeInView";
import PickerField from "../../src/components/common/PickerField";
import PortalHeader from "../../src/components/common/PortalHeader";
import SectionHeader from "../../src/components/common/SectionHeader";
import { ScreenSkeleton } from "../../src/components/common/Skeleton";
import ResultCard from "../../src/components/cards/ResultCard";
import StatCard from "../../src/components/cards/StatCard";
import { useAppTheme } from "../../src/context/AppThemeContext";
import { demoResults } from "../../src/data/demoData";
import { calculateAverageCgpa } from "../../src/utils/calculateCgpa";
import { semesterOptions } from "../../src/utils/pickerOptions";

export default function StudentResults() {
  const [results, setResults] = useState(demoResults);
  const [semester, setSemester] = useState("");
  const [cgpa, setCgpa] = useState("");
  const [courses, setCourses] = useState([{ name: "", credit: "" }]);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const { colors } = useAppTheme();

  const averageCgpa = calculateAverageCgpa(results);

  useEffect(() => {
    getStudentResults()
      .then((data) => setResults(data.results || []))
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, []);

  const handleUpload = async () => {
    if (!semester || !cgpa) {
      Alert.alert("Missing result", "Please enter semester and CGPA.");
      return;
    }

    try {
      setLoading(true);
      const cleanCourses = courses.filter((course) => course.name && course.credit);
      await uploadStudentResult({ semester, cgpa: Number(cgpa), courses: cleanCourses });
      setResults((current) => [...current.filter((item) => item.semester !== semester), { semester, cgpa: Number(cgpa), courses: cleanCourses }]);
      setSemester("");
      setCgpa("");
      setCourses([{ name: "", credit: "" }]);
      Alert.alert("Saved", "Your result has been uploaded.");
    } catch (error) {
      Alert.alert("Upload blocked", error.response?.data?.message || "Result upload may be closed by admin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${colors.background}`}>
      <PortalHeader compact />
      <ScrollView contentContainerClassName="px-4 pb-28 pt-5">
        <FadeInView>
          {pageLoading ? <ScreenSkeleton cards={4} /> : null}
          {!pageLoading ? (
          <>
          <Text className={`mt-3 text-3xl font-bold ${colors.text}`}>Academic</Text>
          <Text className={`mt-1 text-sm ${colors.muted}`}>Semester results, running-semester courses, and average CGPA.</Text>

          <View className="mt-5">
            <StatCard label="Average CGPA" value={averageCgpa.toFixed(2)} tone="amber" />
          </View>

          <View className="mt-6">
            <SectionHeader title="Semester Results" />
            {results.map((result) => (
              <ResultCard key={result._id || result.semester} result={result} />
            ))}
          </View>

          <View className={`mt-5 rounded-2xl p-5 ${colors.card}`} style={{ elevation: 3 }}>
            <SectionHeader title="Upload Result" subtitle="Available only during admin allowed dates" />
            <PickerField label="Semester" value={semester} onChange={setSemester} options={semesterOptions} icon="school-outline" />
            <AppInput label="CGPA" value={cgpa} onChangeText={setCgpa} placeholder="3.75" keyboardType="decimal-pad" />
            <SectionHeader title="Running Semester Courses" subtitle="Add the courses you are taking this semester when admin gives course upload access" />
            {courses.map((course, index) => (
              <View key={index} className="mb-2 rounded-2xl bg-teal-50 p-3">
                <AppInput
                  label="Course Name"
                  value={course.name}
                  onChangeText={(value) => setCourses((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: value } : item))}
                  placeholder="Data Structures"
                />
                <AppInput
                  label="Credit Hour"
                  value={course.credit}
                  onChangeText={(value) => setCourses((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, credit: value } : item))}
                  placeholder="3"
                  keyboardType="decimal-pad"
                />
              </View>
            ))}
            <AppButton title="Add Another Course" onPress={() => setCourses((current) => [...current, { name: "", credit: "" }])} variant="light" className="mb-3" />
            <AppButton title="Save Result" onPress={handleUpload} loading={loading} />
          </View>
          </>
          ) : null}
        </FadeInView>
      </ScrollView>
    </View>
  );
}
