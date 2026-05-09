import { useEffect, useRef } from "react";
import { Animated, Image, View } from "react-native";

const splashIcon = require("../../../assets/images/kyau-splash-icon.png");

export default function LaunchSplash({ onFinish }) {
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const haloScale = useRef(new Animated.Value(0.95)).current;
  const haloOpacity = useRef(new Animated.Value(0.28)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.sequence([
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.spring(scale, {
            toValue: 1.06,
            friction: 5,
            tension: 90,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(scale, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.delay(280),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(haloScale, {
          toValue: 1.2,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(haloOpacity, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onFinish?.());
  }, [haloOpacity, haloScale, onFinish, opacity, scale]);

  return (
    <Animated.View
      className="absolute inset-0 items-center justify-center bg-teal-800"
      style={{ opacity, zIndex: 999 }}
      pointerEvents="none"
    >
      <View className="items-center justify-center">
        <Animated.View
          className="absolute rounded-full bg-amber-300"
          style={{
            width: 190,
            height: 190,
            opacity: haloOpacity,
            transform: [{ scale: haloScale }],
          }}
        />
        <Animated.View style={{ transform: [{ scale }] }}>
          <Image source={splashIcon} style={{ width: 170, height: 170 }} resizeMode="contain" />
        </Animated.View>
      </View>
    </Animated.View>
  );
}
