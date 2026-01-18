import React, { useEffect } from "react";
import { StyleSheet, View, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameButton } from "@/components/GameButton";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type VictoryRouteProp = RouteProp<RootStackParamList, "Victory">;

const PARTICLE_COUNT = 20;

function TokenParticle({ delay, index }: { delay: number; index: number }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    const startX = (Math.random() - 0.5) * 200;
    translateX.value = startX;

    setTimeout(() => {
      opacity.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(1, { duration: 1000 }),
        withTiming(0, { duration: 500 })
      );

      translateY.value = withSequence(
        withTiming(-100, { duration: 800, easing: Easing.out(Easing.cubic) }),
        withTiming(-50, { duration: 1000, easing: Easing.in(Easing.cubic) })
      );

      scale.value = withSequence(
        withSpring(1, { damping: 10 }),
        withTiming(0.5, { duration: 500 })
      );

      rotation.value = withRepeat(
        withTiming(360, { duration: 2000, easing: Easing.linear }),
        -1
      );
    }, delay);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.particle, animatedStyle]}>
      <Image
        source={require("../../assets/images/token-icon.png")}
        style={styles.particleImage}
      />
    </Animated.View>
  );
}

export default function VictoryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VictoryRouteProp>();
  const { dungeon } = route.params;
  const { addTokens, completeDungeon } = useWallet();

  const glowScale = useSharedValue(1);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const handleClaimRewards = async () => {
    await addTokens(dungeon.tokenReward);
    await completeDungeon(dungeon.id);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.navigate("MainMenu");
  };

  const handlePlayAgain = () => {
    navigation.replace("Game", { dungeon });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[GameColors.background, "#1A1040", GameColors.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.particleContainer}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <TokenParticle key={i} delay={i * 150} index={i} />
        ))}
      </View>

      <View style={[styles.content, { paddingTop: insets.top + Spacing["3xl"] }]}>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <ThemedText style={styles.title}>VICTORY!</ThemedText>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(400).springify()}
          style={styles.heroContainer}
        >
          <Animated.View style={[styles.glow, glowStyle]} />
          <Image
            source={require("../../assets/images/victory-hero.png")}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(600).springify()}
          style={styles.rewardCard}
        >
          <ThemedText style={styles.rewardLabel}>Dungeon Cleared!</ThemedText>
          <ThemedText style={styles.dungeonName}>{dungeon.name}</ThemedText>
          
          <View style={styles.rewardRow}>
            <Image
              source={require("../../assets/images/token-icon.png")}
              style={styles.rewardIcon}
            />
            <ThemedText style={styles.rewardAmount}>+{dungeon.tokenReward}</ThemedText>
            <ThemedText style={styles.rewardText}>Tokens Earned</ThemedText>
          </View>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(800).springify()}
          style={[styles.buttons, { paddingBottom: insets.bottom + Spacing.xl }]}
        >
          <GameButton
            onPress={handleClaimRewards}
            variant="secondary"
            size="large"
            style={styles.claimButton}
          >
            Claim Rewards
          </GameButton>

          <GameButton
            onPress={handlePlayAgain}
            variant="ghost"
            style={styles.playAgainButton}
          >
            Play Again
          </GameButton>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  particleContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  particle: {
    position: "absolute",
  },
  particleImage: {
    width: 32,
    height: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontSize: 56,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.success,
    textAlign: "center",
    textShadowColor: GameColors.success,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  heroContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  glow: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: GameColors.warning,
    opacity: 0.2,
  },
  heroImage: {
    width: 280,
    height: 320,
  },
  rewardCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.success,
    marginBottom: Spacing.xl,
  },
  rewardLabel: {
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textTransform: "uppercase",
    marginBottom: Spacing.xs,
  },
  dungeonName: {
    fontSize: 24,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.lg,
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  rewardIcon: {
    width: 32,
    height: 32,
    marginRight: Spacing.sm,
  },
  rewardAmount: {
    fontSize: 32,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.warning,
    marginRight: Spacing.sm,
  },
  rewardText: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
  },
  buttons: {
    gap: Spacing.md,
  },
  claimButton: {
    width: "100%",
  },
  playAgainButton: {
    width: "100%",
  },
});
