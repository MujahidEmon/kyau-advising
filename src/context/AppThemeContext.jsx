import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

const AppThemeContext = createContext(null);
const themeKey = "kyau_theme";

export function AppThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState(systemScheme === "dark" ? "dark" : "light");
  const [hasManualTheme, setHasManualTheme] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem(themeKey);
      if (savedTheme === "dark" || savedTheme === "light") {
        setHasManualTheme(true);
        setTheme(savedTheme);
      }
    };

    loadTheme();
  }, []);

  useEffect(() => {
    if (!hasManualTheme) {
      setTheme(systemScheme === "dark" ? "dark" : "light");
    }
  }, [hasManualTheme, systemScheme]);

  const toggleTheme = useCallback(async () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setHasManualTheme(true);
    setTheme(nextTheme);
    await AsyncStorage.setItem(themeKey, nextTheme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      colors:
        theme === "dark"
          ? {
              background: "bg-slate-900",
              card: "bg-slate-800/95",
              softCard: "bg-slate-700/80",
              text: "text-white",
              muted: "text-slate-300",
              border: "border-slate-700",
              header: "bg-slate-950",
            }
          : {
              background: "bg-slate-100",
              card: "bg-white/95",
              softCard: "bg-white/70",
              text: "text-slate-950",
              muted: "text-slate-500",
              border: "border-white/70",
              header: "bg-teal-800",
            },
      toggleTheme,
    }),
    [theme, toggleTheme]
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);

  if (!context) {
    throw new Error("useAppTheme must be used inside AppThemeProvider");
  }

  return context;
};
