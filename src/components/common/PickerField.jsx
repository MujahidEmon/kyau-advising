import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { useAppTheme } from "../../context/AppThemeContext";

export default function PickerField({
  label,
  value,
  placeholder = "Select",
  options = [],
  onChange,
  icon = "chevron-down-outline",
}) {
  const [open, setOpen] = useState(false);
  const { colors, isDark } = useAppTheme();
  const selected = options.find((item) => item.value === value);

  return (
    <View className="mb-4">
      <Text className={`mb-2 text-sm font-semibold ${colors.muted}`}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        className={`min-h-12 flex-row items-center justify-between rounded-xl border px-4 py-3 ${colors.border} ${isDark ? "bg-slate-700" : "bg-slate-100"}`}
      >
        <Text
          className={`flex-1 pr-3 text-sm ${selected ? colors.text : colors.muted}`}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={{ minWidth: 0 }}
        >
          {selected?.label || placeholder}
        </Text>
        <Ionicons name={icon} size={18} color={isDark ? "#cbd5e1" : "#475569"} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable className={`max-h-[70%] rounded-t-3xl p-4 ${colors.card}`}>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className={`text-lg font-bold ${colors.text}`}>{label}</Text>
              <Pressable onPress={() => setOpen(false)} className="h-10 w-10 items-center justify-center rounded-full">
                <Ionicons name="close-outline" size={24} color={isDark ? "#ffffff" : "#0f172a"} />
              </Pressable>
            </View>
            <ScrollView>
              {options.map((item) => (
                <Pressable
                  key={item.value}
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                  className={`mb-2 rounded-2xl px-4 py-3 ${item.value === value ? "bg-teal-700" : isDark ? "bg-slate-700" : "bg-slate-100"}`}
                >
                  <Text className={`font-semibold ${item.value === value ? "text-white" : colors.text}`}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
