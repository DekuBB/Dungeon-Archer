import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  StyleSheet,
  View,
  Image,
  ImageBackground,
  Dimensions,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Dungeon } from "@/components/DungeonCard";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type GameRouteProp = RouteProp<RootStackParamList, "Game">;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface Enemy {
  id: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<GameRouteProp>();
  const { dungeon } = route.params;

  const [health, setHealth] = useState(100);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [gameTime, setGameTime] = useState(0);

  const playerX = useSharedValue(SCREEN_WIDTH / 2 - 30);
  const playerY = useSharedValue(SCREEN_HEIGHT - 200);
  const playerScale = useSharedValue(1);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnRef = useRef<NodeJS.Timeout | null>(null);
  const projectileIdRef = useRef(0);
  const enemyIdRef = useRef(0);

  const spawnEnemy = useCallback(() => {
    const newEnemy: Enemy = {
      id: enemyIdRef.current++,
      x: Math.random() * (SCREEN_WIDTH - 60) + 30,
      y: -50,
      health: 30,
      maxHealth: 30,
    };
    setEnemies((prev) => [...prev, newEnemy]);
  }, []);

  const shootProjectile = useCallback(() => {
    if (enemies.length === 0) return;

    const closestEnemy = enemies.reduce((closest, enemy) => {
      const distToCurrent = Math.abs(enemy.y - playerY.value);
      const distToClosest = Math.abs(closest.y - playerY.value);
      return distToCurrent < distToClosest ? enemy : closest;
    });

    const newProjectile: Projectile = {
      id: projectileIdRef.current++,
      x: playerX.value + 30,
      y: playerY.value,
      targetX: closestEnemy.x,
      targetY: closestEnemy.y,
    };

    setProjectiles((prev) => [...prev, newProjectile]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [enemies, playerX.value, playerY.value]);

  useEffect(() => {
    if (isPaused) return;

    gameLoopRef.current = setInterval(() => {
      setGameTime((prev) => prev + 1);

      setEnemies((prev) =>
        prev
          .map((enemy) => ({ ...enemy, y: enemy.y + 1 }))
          .filter((enemy) => enemy.y < SCREEN_HEIGHT && enemy.health > 0)
      );

      setProjectiles((prev) => {
        const updated = prev
          .map((p) => {
            const dx = p.targetX - p.x;
            const dy = p.targetY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 10) return null;
            return {
              ...p,
              x: p.x + (dx / dist) * 15,
              y: p.y + (dy / dist) * 15,
            };
          })
          .filter(Boolean) as Projectile[];

        updated.forEach((proj) => {
          setEnemies((enemies) =>
            enemies.map((enemy) => {
              const dx = enemy.x - proj.x;
              const dy = enemy.y - proj.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 40) {
                const newHealth = enemy.health - 10;
                if (newHealth <= 0) {
                  setScore((s) => s + 10);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                return { ...enemy, health: newHealth };
              }
              return enemy;
            })
          );
        });

        return updated;
      });

      setEnemies((prev) => {
        prev.forEach((enemy) => {
          if (enemy.y > playerY.value - 50 && enemy.health > 0) {
            setHealth((h) => {
              const newHealth = h - 5;
              if (newHealth <= 0) {
                navigation.replace("Defeat", { dungeon });
              }
              return Math.max(0, newHealth);
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
        });
        return prev.filter((e) => e.y <= playerY.value - 50 || e.health <= 0);
      });

      if (score >= 100) {
        navigation.replace("Victory", { dungeon });
      }
    }, 50);

    spawnRef.current = setInterval(spawnEnemy, 2000);

    const shootInterval = setInterval(shootProjectile, 500);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      if (spawnRef.current) clearInterval(spawnRef.current);
      clearInterval(shootInterval);
    };
  }, [isPaused, shootProjectile, spawnEnemy, score, navigation, dungeon]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      playerX.value = Math.max(
        0,
        Math.min(SCREEN_WIDTH - 60, event.absoluteX - 30)
      );
    })
    .onStart(() => {
      playerScale.value = withSpring(1.1);
    })
    .onEnd(() => {
      playerScale.value = withSpring(1);
    });

  const playerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: playerX.value },
      { translateY: playerY.value },
      { scale: playerScale.value },
    ],
  }));

  const handlePause = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsPaused(!isPaused);
  };

  const handleExit = () => {
    navigation.goBack();
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <ImageBackground
        source={dungeon.backgroundImage}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(10,14,39,0.3)", "rgba(10,14,39,0.6)"]}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.hud, { paddingTop: insets.top + Spacing.md }]}>
          <View style={styles.healthContainer}>
            <ThemedText style={styles.healthLabel}>HP</ThemedText>
            <View style={styles.healthBarBg}>
              <View
                style={[styles.healthBarFill, { width: `${health}%` }]}
              />
            </View>
          </View>

          <View style={styles.scoreContainer}>
            <Image
              source={require("../../assets/images/token-icon.png")}
              style={styles.tokenIcon}
            />
            <ThemedText style={styles.scoreText}>{score}</ThemedText>
          </View>

          <Pressable onPress={handlePause} style={styles.pauseButton}>
            <Feather
              name={isPaused ? "play" : "pause"}
              size={24}
              color={GameColors.textPrimary}
            />
          </Pressable>
        </View>

        <GestureDetector gesture={panGesture}>
          <View style={styles.gameArea}>
            {enemies.map((enemy) => (
              <Animated.View
                key={enemy.id}
                style={[
                  styles.enemy,
                  {
                    left: enemy.x,
                    top: enemy.y,
                  },
                ]}
              >
                <View style={styles.enemyHealthBar}>
                  <View
                    style={[
                      styles.enemyHealthFill,
                      { width: `${(enemy.health / enemy.maxHealth) * 100}%` },
                    ]}
                  />
                </View>
                <View style={styles.enemyBody} />
              </Animated.View>
            ))}

            {projectiles.map((proj) => (
              <View
                key={proj.id}
                style={[
                  styles.projectile,
                  {
                    left: proj.x,
                    top: proj.y,
                  },
                ]}
              />
            ))}

            <Animated.View style={[styles.player, playerAnimatedStyle]}>
              <Image
                source={require("../../assets/images/player-character.png")}
                style={styles.playerImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
        </GestureDetector>

        {isPaused ? (
          <View style={styles.pauseOverlay}>
            <ThemedText style={styles.pauseTitle}>PAUSED</ThemedText>
            <Pressable onPress={handlePause} style={styles.resumeButton}>
              <ThemedText style={styles.resumeText}>Resume</ThemedText>
            </Pressable>
            <Pressable onPress={handleExit} style={styles.exitButton}>
              <ThemedText style={styles.exitText}>Exit Dungeon</ThemedText>
            </Pressable>
          </View>
        ) : null}
      </ImageBackground>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  background: {
    flex: 1,
  },
  hud: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    zIndex: 10,
  },
  healthContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  healthLabel: {
    color: GameColors.textPrimary,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 14,
    marginRight: Spacing.sm,
  },
  healthBarBg: {
    flex: 1,
    maxWidth: 120,
    height: 12,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 6,
    overflow: "hidden",
  },
  healthBarFill: {
    height: "100%",
    backgroundColor: GameColors.success,
    borderRadius: 6,
  },
  scoreContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tokenIcon: {
    width: 20,
    height: 20,
    marginRight: Spacing.xs,
  },
  scoreText: {
    color: GameColors.warning,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 18,
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.lg,
  },
  gameArea: {
    flex: 1,
  },
  player: {
    position: "absolute",
    width: 60,
    height: 80,
  },
  playerImage: {
    width: 60,
    height: 80,
  },
  enemy: {
    position: "absolute",
    width: 50,
    alignItems: "center",
  },
  enemyHealthBar: {
    width: 40,
    height: 4,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 2,
    marginBottom: 4,
  },
  enemyHealthFill: {
    height: "100%",
    backgroundColor: GameColors.danger,
    borderRadius: 2,
  },
  enemyBody: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GameColors.danger,
    borderWidth: 3,
    borderColor: "#CC2952",
  },
  projectile: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: GameColors.secondary,
    shadowColor: GameColors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,14,39,0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  pauseTitle: {
    fontSize: 48,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing["3xl"],
  },
  resumeButton: {
    backgroundColor: GameColors.primary,
    paddingHorizontal: Spacing["3xl"],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  resumeText: {
    color: GameColors.textPrimary,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 18,
    textTransform: "uppercase",
  },
  exitButton: {
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing["3xl"],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  exitText: {
    color: GameColors.danger,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 18,
    textTransform: "uppercase",
  },
});
