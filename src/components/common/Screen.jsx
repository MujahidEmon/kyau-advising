import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../../context/AppThemeContext";

export default function Screen({ children, className = "" }) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView className={`flex-1 ${colors.background} ${className}`} edges={["top", "bottom"]}>
      {children}
    </SafeAreaView>
  );
}
