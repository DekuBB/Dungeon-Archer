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
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameButton } from "@/components/GameButton";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type DefeatRouteProp = RouteProp<RootStackParamList, "Defeat">;

export default function DefeatScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<DefeatRouteProp>();
  const { dungeon } = route.params;

  const pulseOpacity = useSharedValue(0.3);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 2000 }),
        withTiming(0.3, { duration: 2000 })
      ),
      -1
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const handleTryAgain = () => {
    navigation.replace("Game", { dungeon });
  };

  const handleReturnToMenu = () => {
    navigation.navigate("MainMenu");
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[GameColors.background, "#2A1020", GameColors.background]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.overlay, pulseStyle]}>
        <LinearGradient
          colors={["transparent", GameColors.danger, "transparent"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>

      <View style={[styles.content, { paddingTop: insets.top + Spacing["3xl"] }]}>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <ThemedText style={styles.title}>DEFEATED</ThemedText>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(400).springify()}
          style={styles.heroContainer}
        >
          <Image
            source={require("../../assets/images/defeat-hero.png")}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(600).springify()}
          style={styles.messageCard}
        >
          <ThemedText style={styles.dungeonName}>{dungeon.name}</ThemedText>
          <ThemedText style={styles.message}>
            The dungeon proved too challenging this time.
          </ThemedText>
          <ThemedText style={styles.encouragement}>
            Train harder and try again!
          </ThemedText>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(800).springify()}
          style={[styles.buttons, { paddingBottom: insets.bottom + Spacing.xl }]}
        >
          <GameButton
            onPress={handleTryAgain}
            variant="danger"
            size="large"
            style={styles.tryAgainButton}
          >
            Try Again
          </GameButton>

          <GameButton
            onPress={handleReturnToMenu}
            variant="ghost"
            style={styles.menuButton}
          >
            Return to Menu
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: "none",
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontSize: 48,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.danger,
    textAlign: "center",
    textShadowColor: GameColors.danger,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  heroContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heroImage: {
    width: 260,
    height: 300,
    opacity: 0.9,
  },
  messageCard: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.surfaceLight,
    marginBottom: Spacing.xl,
  },
  dungeonName: {
    fontSize: 20,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.md,
  },
  message: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  encouragement: {
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.primary,
    textAlign: "center",
  },
  buttons: {
    gap: Spacing.md,
  },
  tryAgainButton: {
    width: "100%",
  },
  menuButton: {
    width: "100%",
  },
});
