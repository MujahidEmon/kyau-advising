import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useMemo, useState } from "react";
import { useAppTheme } from "../../context/AppThemeContext";

const hours = Array.from({ length: 12 }, (_, index) => String(index + 1));
const minutes = Array.from({ length: 12 }, (_, index) => String(index * 5).padStart(2, "0"));
const periods = ["AM", "PM"];

export default function ClockTimePicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState("10");
  const [minute, setMinute] = useState("00");
  const [period, setPeriod] = useState("AM");
  const { colors, isDark } = useAppTheme();

  const displayValue = useMemo(() => value || "Select time", [value]);

  const updateTime = (nextHour = hour, nextMinute = minute, nextPeriod = period) => {
    onChange(`${nextHour.padStart(2, "0")}:${nextMinute} ${nextPeriod}`);
  };

  const selectHour = (nextHour) => {
    setHour(nextHour);
    updateTime(nextHour, minute, period);
  };

  const selectMinute = (nextMinute) => {
    setMinute(nextMinute);
    updateTime(hour, nextMinute, period);
  };

  const selectPeriod = (nextPeriod) => {
    setPeriod(nextPeriod);
    updateTime(hour, minute, nextPeriod);
  };

  const toggleOpen = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && !value) {
      updateTime(hour, minute, period);
    }
  };

  const done = () => {
    setOpen(false);
  };

  const renderOptions = (items, selectedValue, onSelect) => (
    <View className="flex-row flex-wrap gap-2">
      {items.map((item) => {
        const selected = item === selectedValue;
        return (
          <Pressable
            key={item}
            onPress={() => onSelect(item)}
            className={`h-10 items-center w-14 justify-center rounded-xl ${
              selected ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"
            }`}
            // style={{ width: 59 }}
          >
            <Text className={`text-sm font-bold ${selected ? "text-white" : colors.text}`}>{item}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View className="mb-4">
      <Text className={`mb-2 text-sm font-semibold ${colors.muted}`}>{label}</Text>
      <Pressable
        onPress={toggleOpen}
        className={`min-h-12 flex-row items-center justify-between rounded-xl border px-4 py-3 ${colors.border} ${isDark ? "bg-slate-700" : "bg-slate-100"}`}
      >
        <Text className={`font-semibold ${value ? colors.text : colors.muted}`}>{displayValue}</Text>
        <Ionicons name={open ? "chevron-up-outline" : "time-outline"} size={24} color={isDark ? "#cbd5e1" : "#475569"} />
      </Pressable>

      {open ? (
        <View className={`mt-3 rounded-2xl border p-4 ${colors.border} ${colors.softCard}`}>
          <View className="mb-4">
            <Text className={`mb-3 text-sm font-bold ${colors.muted}`}>Hour</Text>
            {renderOptions(hours, hour, selectHour)}
          </View>

          <View className="mb-4">
            <Text className={`mb-3 text-sm font-bold ${colors.muted}`}>Minute</Text>
            {renderOptions(minutes, minute, selectMinute)}
          </View>

          <View className="mb-4">
            <Text className={`mb-3 text-sm font-bold ${colors.muted}`}>Period</Text>
            <View className="flex-row gap-3">
              {periods.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => selectPeriod(item)}
                  className={`h-11 flex-1 items-center justify-center rounded-2xl ${period === item ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`text-center font-bold ${period === item ? "text-white" : colors.text}`}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable onPress={done} className="rounded-2xl bg-teal-800 py-3">
            <Text className="text-center font-bold text-white">Done</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
