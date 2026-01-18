import React from "react";
import { StyleSheet, View, Image, ImageSourcePropType } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

export interface Dungeon {
  id: number;
  name: string;
  difficulty: "Easy" | "Medium" | "Hard";
  stage: number;
  tokenReward: number;
  isLocked: boolean;
  backgroundImage: ImageSourcePropType;
}

interface DungeonCardProps {
  dungeon: Dungeon;
  onPress: (dungeon: Dungeon) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DungeonCard({ dungeon, onPress }: DungeonCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!dungeon.isLocked) {
      scale.value = withSpring(0.97, { damping: 15 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const handlePress = async () => {
    if (!dungeon.isLocked) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress(dungeon);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  };

  const getDifficultyColor = () => {
    switch (dungeon.difficulty) {
      case "Easy":
        return GameColors.success;
      case "Medium":
        return GameColors.warning;
      case "Hard":
        return GameColors.danger;
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
    >
      <Image source={dungeon.backgroundImage} style={styles.background} />
      <LinearGradient
        colors={["transparent", "rgba(10,14,39,0.9)"]}
        style={styles.overlay}
      />
      
      {dungeon.isLocked ? (
        <View style={styles.lockedOverlay}>
          <Image
            source={require("../../assets/images/locked-icon.png")}
            style={styles.lockIcon}
            resizeMode="contain"
          />
          <ThemedText style={styles.lockedText}>Locked</ThemedText>
        </View>
      ) : null}
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor() }]}>
            <ThemedText style={styles.difficultyText}>{dungeon.difficulty}</ThemedText>
          </View>
          <ThemedText style={styles.stage}>Stage {dungeon.stage}</ThemedText>
        </View>
        
        <View style={styles.footer}>
          <ThemedText style={styles.name}>{dungeon.name}</ThemedText>
          <View style={styles.reward}>
            <Image
              source={require("../../assets/images/token-icon.png")}
              style={styles.tokenIcon}
              resizeMode="contain"
            />
            <ThemedText style={styles.rewardText}>+{dungeon.tokenReward}</ThemedText>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 160,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.lg,
    borderWidth: 2,
    borderColor: GameColors.surfaceLight,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  lockedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,14,39,0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  lockIcon: {
    width: 48,
    height: 48,
    marginBottom: Spacing.sm,
    opacity: 0.8,
  },
  lockedText: {
    color: GameColors.warning,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 16,
    textTransform: "uppercase",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  difficultyText: {
    color: GameColors.background,
    fontSize: 12,
    fontFamily: "Rajdhani_700Bold",
    textTransform: "uppercase",
  },
  stage: {
    color: GameColors.textSecondary,
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  name: {
    color: GameColors.textPrimary,
    fontSize: 20,
    fontFamily: "Rajdhani_700Bold",
  },
  reward: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,184,0,0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  tokenIcon: {
    width: 18,
    height: 18,
    marginRight: Spacing.xs,
  },
  rewardText: {
    color: GameColors.warning,
    fontSize: 16,
    fontFamily: "Rajdhani_700Bold",
  },
});
