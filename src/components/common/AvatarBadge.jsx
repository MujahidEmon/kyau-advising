import { Image, Text, View } from "react-native";

export default function AvatarBadge({ initials = "KY", photo, size = "md", className = "" }) {
  const sizes = {
    sm: "h-12 w-12",
    md: "h-16 w-16",
    lg: "h-32 w-32",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-4xl",
  };

  return (
    <View className={`${sizes[size]} overflow-hidden items-center justify-center rounded-full bg-emerald-600 ${className}`}>
      {photo ? (
        <Image source={{ uri: photo }} className="h-full w-full" resizeMode="cover" />
      ) : (
        <Text className={`${textSizes[size]} font-bold text-white`}>
          {(initials || "KY").slice(0, 2).toUpperCase()}
        </Text>
      )}
    </View>
  );
}
