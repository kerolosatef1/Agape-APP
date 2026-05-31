import React, { useEffect, useRef } from "react";
import { View, Animated, Easing } from "react-native";
import { Plus } from "lucide-react-native";

// مواضع الصلبان + إعدادات الحركة لكل واحد
const CROSSES = [
  { top: "6%",  left: "10%",  size: 30, opacity: 0.08, dur: 5200, delay: 0,    drift: 14, rotate: 8 },
  { top: "12%", right: "12%", size: 44, opacity: 0.07, dur: 6400, delay: 600,  drift: 18, rotate: -10 },
  { top: "26%", left: "6%",   size: 24, opacity: 0.07, dur: 4800, delay: 1200, drift: 12, rotate: 12 },
  { top: "34%", right: "8%",  size: 34, opacity: 0.06, dur: 7000, delay: 400,  drift: 20, rotate: -8 },
  { top: "46%", left: "14%",  size: 40, opacity: 0.06, dur: 6000, delay: 1500, drift: 16, rotate: 10 },
  { top: "58%", right: "16%", size: 26, opacity: 0.06, dur: 5600, delay: 800,  drift: 13, rotate: -12 },
  { top: "70%", left: "9%",   size: 32, opacity: 0.055, dur: 6800, delay: 200,  drift: 17, rotate: 9 },
  { top: "80%", right: "11%", size: 38, opacity: 0.055, dur: 5000, delay: 1000, drift: 15, rotate: -7 },
] as const;

type CrossConf = (typeof CROSSES)[number];

function FloatingCross({ conf }: { conf: CrossConf }) {
  // قيمة واحدة من 0→1→0 تتكرر، نشتق منها كل الحركات
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, {
          toValue: 1,
          duration: conf.dur,
          delay: conf.delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(t, {
          toValue: 0,
          duration: conf.dur,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [t, conf]);

  // طفو رأسي
  const translateY = t.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -conf.drift],
  });
  // انجراف أفقي خفيف (نص المسافة)
  const translateX = t.interpolate({
    inputRange: [0, 1],
    outputRange: [0, conf.drift * 0.4],
  });
  // دوران خفيف
  const rotate = t.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${conf.rotate}deg`],
  });
  // نبض في الشفافية
  const opacity = t.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [conf.opacity, conf.opacity * 1.7, conf.opacity],
  });

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: conf.top as any,
        left: (conf as any).left,
        right: (conf as any).right,
        opacity,
        transform: [{ translateX }, { translateY }, { rotate }],
      }}
    >
      <Plus size={conf.size} color="#ffffff" strokeWidth={2.5} />
    </Animated.View>
  );
}

export function CrossPattern() {
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
      {CROSSES.map((c, i) => (
        <FloatingCross key={i} conf={c} />
      ))}
    </View>
  );
}