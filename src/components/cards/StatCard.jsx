import { Text, View } from "react-native";

export default function StatCard({ label, value, tone = "teal" }) {
  const tones = {
    teal: "bg-teal-700",
    slate: "bg-slate-900",
    amber: "bg-amber-500",
    rose: "bg-rose-600",
  };

  return (
    <View className={`flex-1 rounded-2xl p-4 ${tones[tone]}`}>
      <Text className="text-xs font-semibold uppercase text-white/80">{label}</Text>
      <Text className="mt-2 text-2xl font-bold text-white">{value}</Text>
    </View>
  );
}
