import Constants from "expo-constants";
import { useEffect } from "react";
import { Platform } from "react-native";
import { registerPushToken, unregisterPushToken } from "../api/notificationApi";
import { useAuth } from "../context/AuthContext";

const canUseRemotePushNotifications = () => {
  return Platform.OS !== "web" && Constants.appOwnership !== "expo";
};

async function getExpoPushToken(Notifications, Device) {
  if (!canUseRemotePushNotifications() || !Device.isDevice) return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#0f766e",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.easConfig?.projectId ||
    Constants.expoConfig?.extra?.projectId;

  const tokenData = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  return tokenData.data;
}

export function usePushNotifications() {
  const { user, token } = useAuth();

  useEffect(() => {
    let mounted = true;
    let registeredToken = null;

    const register = async () => {
      if (!token || !user) return;
      if (!canUseRemotePushNotifications()) return;

      try {
        const [Notifications, Device] = await Promise.all([
          import("expo-notifications"),
          import("expo-device"),
        ]);

        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true,
          }),
        });

        const expoPushToken = await getExpoPushToken(Notifications, Device);
        if (!expoPushToken || !mounted) return;

        registeredToken = expoPushToken;
        await registerPushToken({
          expoPushToken,
          platform: Platform.OS,
          deviceName: Device.deviceName,
        });
      } catch (_error) {}
    };

    register();

    return () => {
      mounted = false;
      if (registeredToken) {
        unregisterPushToken(registeredToken).catch(() => {});
      }
    };
  }, [token, user]);
}
