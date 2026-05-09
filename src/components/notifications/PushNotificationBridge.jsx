import { usePushNotifications } from "../../hooks/usePushNotifications";

export default function PushNotificationBridge() {
  usePushNotifications();
  return null;
}
