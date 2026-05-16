import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

export default function useAutoRefresh(refreshFn, { interval = 15000, enabled = true } = {}) {
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;

      refreshFn();
      const timerId = interval ? setInterval(refreshFn, interval) : null;

      return () => {
        if (timerId) clearInterval(timerId);
      };
    }, [enabled, interval, refreshFn])
  );
}
