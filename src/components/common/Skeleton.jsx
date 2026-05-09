import { View } from "react-native";
import { useAppTheme } from "../../context/AppThemeContext";

export function SkeletonLine({ width = "100%", height = 14, className = "" }) {
  const { isDark } = useAppTheme();

  return (
    <View
      className={`rounded-full ${isDark ? "bg-slate-700" : "bg-slate-200"} ${className}`}
      style={{ width, height }}
    />
  );
}

export function SkeletonCard({ lines = 3, avatar = false, className = "" }) {
  const { colors, isDark } = useAppTheme();

  return (
    <View className={`mb-3 rounded-2xl p-4 ${colors.card} ${className}`} style={{ elevation: 1 }}>
      <View className="flex-row items-center">
        {avatar ? <View className={`mr-3 h-11 w-11 rounded-full ${isDark ? "bg-slate-700" : "bg-slate-200"}`} /> : null}
        <View className="flex-1">
          {Array.from({ length: lines }).map((_, index) => (
            <SkeletonLine
              key={index}
              width={index === 0 ? "72%" : index === lines - 1 ? "46%" : "92%"}
              height={index === 0 ? 16 : 12}
              className={index ? "mt-3" : ""}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export function ScreenSkeleton({ cards = 4, header = true }) {
  return (
    <View>
      {header ? (
        <View className="mb-5">
          <SkeletonLine width="48%" height={28} />
          <SkeletonLine width="78%" height={13} className="mt-3" />
        </View>
      ) : null}
      {Array.from({ length: cards }).map((_, index) => (
        <SkeletonCard key={index} lines={index === 0 ? 2 : 3} avatar={index % 2 === 1} />
      ))}
    </View>
  );
}
