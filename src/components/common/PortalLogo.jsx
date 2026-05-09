import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

export default function PortalLogo({ size = 64 }) {
  return (
    <View
      className="items-center justify-center rounded-full bg-amber-500"
      style={{
        width: size,
        height: size,
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 3 },
        elevation: 5,
      }}
    >
      <Ionicons name="school-outline" size={Math.round(size * 0.48)} color="#ffffff" />
    </View>
  );
}
