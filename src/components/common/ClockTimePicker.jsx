import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMemo, useState } from "react";
import { useAppTheme } from "../../context/AppThemeContext";

const hours = Array.from({ length: 12 }, (_, index) => index + 1);
const minutes = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

export default function ClockTimePicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState("10");
  const [minute, setMinute] = useState("00");
  const [period, setPeriod] = useState("AM");
  const { colors, isDark } = useAppTheme();

  const displayValue = useMemo(() => value || "Select time", [value]);

  const saveTime = () => {
    onChange(`${hour.padStart(2, "0")}:${minute} ${period}`);
    setOpen(false);
  };

  return (
    <View className="mb-4">
      <Text className={`mb-2 text-sm font-semibold ${colors.muted}`}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        className={`min-h-12 flex-row items-center justify-between rounded-xl border px-4 py-3 ${colors.border} ${isDark ? "bg-slate-700" : "bg-slate-100"}`}
      >
        <Text className={`font-semibold ${value ? colors.text : colors.muted}`}>{displayValue}</Text>
        <Ionicons name="time-outline" size={20} color={isDark ? "#cbd5e1" : "#475569"} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <SafeAreaView className="flex-1 justify-end bg-black/40" edges={["bottom"]}>
          <View className={`max-h-[92%] rounded-t-3xl p-5 ${colors.card}`}>
            <View className="mb-4 flex-row items-center justify-between">
              <Text className={`text-lg font-bold ${colors.text}`}>Select Meeting Time</Text>
              <Pressable onPress={() => setOpen(false)} className="h-10 w-10 items-center justify-center rounded-full">
                <Ionicons name="close-outline" size={24} color={isDark ? "#ffffff" : "#0f172a"} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-2">
            <View className="items-center">
              <View className={`h-64 w-64 rounded-full border ${colors.border} ${isDark ? "bg-slate-800" : "bg-teal-50"}`}>
                {hours.map((item, index) => {
                  const angle = (index / 12) * 2 * Math.PI - Math.PI / 2;
                  const selected = String(item).padStart(2, "0") === hour;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setHour(String(item).padStart(2, "0"))}
                      className={`absolute h-10 w-10 items-center justify-center rounded-full ${selected ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-white"}`}
                      style={{ left: 112 + Math.cos(angle) * 92, top: 112 + Math.sin(angle) * 92 }}
                    >
                      <Text className={`font-bold ${selected ? "text-white" : colors.text}`}>{item}</Text>
                    </Pressable>
                  );
                })}
                <View className="absolute left-[112px] top-[112px] h-10 w-10 items-center justify-center rounded-full bg-teal-700">
                  <Text className="text-xs font-bold text-white">{minute}</Text>
                </View>
              </View>
            </View>

            <View className="mt-5 flex-row flex-wrap justify-center gap-2">
              {minutes.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setMinute(item)}
                  className={`rounded-2xl px-3 py-2 ${minute === item ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`font-semibold ${minute === item ? "text-white" : colors.text}`}>{item}</Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-4 flex-row gap-3">
              {["AM", "PM"].map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setPeriod(item)}
                  className={`flex-1 rounded-2xl py-3 ${period === item ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`text-center font-bold ${period === item ? "text-white" : colors.text}`}>{item}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable onPress={saveTime} className="mt-4 rounded-2xl bg-teal-800 py-4">
              <Text className="text-center font-bold text-white">Set Time</Text>
            </Pressable>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
