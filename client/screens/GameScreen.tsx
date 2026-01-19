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
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";

import { ThemedText } from "@/components/ThemedText";
import { GameButton } from "@/components/GameButton";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Dungeon } from "@/components/DungeonCard";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type GameRouteProp = RouteProp<RootStackParamList, "Game">;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const GAME_AREA_TOP = 120;
const GAME_AREA_BOTTOM = 200;

interface Enemy {
  id: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  isBoss: boolean;
  speed: number;
  size: number;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  damage: number;
}

const TOTAL_ROUNDS = 10;
const BOSS_ROUNDS = [5, 10];

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<GameRouteProp>();
  const { dungeon } = route.params;

  const [health, setHealth] = useState(100);
  const [maxHealth] = useState(100);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);
  const [enemiesKilledInRound, setEnemiesKilledInRound] = useState(0);
  const [roundComplete, setRoundComplete] = useState(false);
  const [showRoundBanner, setShowRoundBanner] = useState(true);

  const playerX = useSharedValue(SCREEN_WIDTH / 2 - 30);
  const playerY = useSharedValue(SCREEN_HEIGHT - GAME_AREA_BOTTOM);
  const playerScale = useSharedValue(1);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const shootIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const projectileIdRef = useRef(0);
  const enemyIdRef = useRef(0);

  const isBossRound = BOSS_ROUNDS.includes(currentRound);
  const enemiesPerRound = isBossRound ? 1 : 3 + Math.floor(currentRound / 2);

  const spawnEnemiesForRound = useCallback(() => {
    const newEnemies: Enemy[] = [];
    
    if (isBossRound) {
      newEnemies.push({
        id: enemyIdRef.current++,
        x: SCREEN_WIDTH / 2 - 40,
        y: GAME_AREA_TOP + 50,
        health: 150 + (currentRound * 20),
        maxHealth: 150 + (currentRound * 20),
        isBoss: true,
        speed: 0.3,
        size: 80,
      });
    } else {
      const enemyCount = enemiesPerRound;
      for (let i = 0; i < enemyCount; i++) {
        const spacing = SCREEN_WIDTH / (enemyCount + 1);
        newEnemies.push({
          id: enemyIdRef.current++,
          x: spacing * (i + 1) - 25,
          y: GAME_AREA_TOP + 30 + Math.random() * 100,
          health: 20 + (currentRound * 5),
          maxHealth: 20 + (currentRound * 5),
          isBoss: false,
          speed: 0.5 + (currentRound * 0.1),
          size: 50,
        });
      }
    }
    
    setEnemies(newEnemies);
    setEnemiesKilledInRound(0);
    setRoundComplete(false);
  }, [currentRound, isBossRound, enemiesPerRound]);

  useEffect(() => {
    setShowRoundBanner(true);
    const timer = setTimeout(() => {
      setShowRoundBanner(false);
      spawnEnemiesForRound();
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [currentRound, spawnEnemiesForRound]);

  const shootProjectile = useCallback(() => {
    if (enemies.length === 0 || isPaused || showRoundBanner) return;

    const aliveEnemies = enemies.filter(e => e.health > 0);
    if (aliveEnemies.length === 0) return;

    const closestEnemy = aliveEnemies.reduce((closest, enemy) => {
      const distToCurrent = Math.sqrt(
        Math.pow(enemy.x - playerX.value, 2) + Math.pow(enemy.y - playerY.value, 2)
      );
      const distToClosest = Math.sqrt(
        Math.pow(closest.x - playerX.value, 2) + Math.pow(closest.y - playerY.value, 2)
      );
      return distToCurrent < distToClosest ? enemy : closest;
    });

    const dx = closestEnemy.x + closestEnemy.size / 2 - (playerX.value + 30);
    const dy = closestEnemy.y + closestEnemy.size / 2 - playerY.value;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = 12;

    const newProjectile: Projectile = {
      id: projectileIdRef.current++,
      x: playerX.value + 25,
      y: playerY.value - 10,
      velocityX: (dx / dist) * speed,
      velocityY: (dy / dist) * speed,
      damage: 10,
    };

    setProjectiles((prev) => [...prev, newProjectile]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [enemies, isPaused, showRoundBanner, playerX.value, playerY.value]);

  useEffect(() => {
    if (isPaused || showRoundBanner) return;

    shootIntervalRef.current = setInterval(shootProjectile, 400);
    
    return () => {
      if (shootIntervalRef.current) clearInterval(shootIntervalRef.current);
    };
  }, [shootProjectile, isPaused, showRoundBanner]);

  useEffect(() => {
    if (isPaused || showRoundBanner) return;

    gameLoopRef.current = setInterval(() => {
      setEnemies((prev) => {
        return prev.map((enemy) => {
          if (enemy.health <= 0) return enemy;

          let newY = enemy.y;
          let newX = enemy.x;
          
          if (enemy.isBoss) {
            newX = enemy.x + Math.sin(Date.now() / 500) * 2;
            newY = enemy.y + Math.sin(Date.now() / 1000) * 0.5;
          } else {
            newY = enemy.y + enemy.speed;
            newX = enemy.x + Math.sin(Date.now() / 300 + enemy.id) * 0.8;
          }

          newX = Math.max(10, Math.min(SCREEN_WIDTH - enemy.size - 10, newX));

          if (newY > playerY.value - 60 && enemy.health > 0) {
            setHealth((h) => {
              const damage = enemy.isBoss ? 20 : 10;
              const newHealth = h - damage;
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              if (newHealth <= 0) {
                navigation.replace("Defeat", { dungeon });
              }
              return Math.max(0, newHealth);
            });
            return { ...enemy, y: GAME_AREA_TOP + 50, health: enemy.health };
          }

          return { ...enemy, x: newX, y: newY };
        });
      });

      setProjectiles((prev) => {
        const updated: Projectile[] = [];
        
        prev.forEach((proj) => {
          const newX = proj.x + proj.velocityX;
          const newY = proj.y + proj.velocityY;

          if (newY < GAME_AREA_TOP - 20 || newY > SCREEN_HEIGHT || newX < -20 || newX > SCREEN_WIDTH + 20) {
            return;
          }

          let hit = false;
          setEnemies((enemies) =>
            enemies.map((enemy) => {
              if (enemy.health <= 0) return enemy;
              
              const enemyCenterX = enemy.x + enemy.size / 2;
              const enemyCenterY = enemy.y + enemy.size / 2;
              const hitRadius = enemy.size / 2 + 10;
              
              const dx = enemyCenterX - newX;
              const dy = enemyCenterY - newY;
              const dist = Math.sqrt(dx * dx + dy * dy);
              
              if (dist < hitRadius) {
                hit = true;
                const newHealth = enemy.health - proj.damage;
                
                if (newHealth <= 0) {
                  const points = enemy.isBoss ? 50 : 10;
                  setScore((s) => s + points);
                  setEnemiesKilledInRound((k) => k + 1);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                
                return { ...enemy, health: Math.max(0, newHealth) };
              }
              return enemy;
            })
          );

          if (!hit) {
            updated.push({ ...proj, x: newX, y: newY });
          }
        });

        return updated;
      });
    }, 16);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPaused, showRoundBanner, navigation, dungeon, playerY.value]);

  useEffect(() => {
    const aliveEnemies = enemies.filter(e => e.health > 0);
    if (aliveEnemies.length === 0 && enemies.length > 0 && !roundComplete && !showRoundBanner) {
      setRoundComplete(true);
      
      if (currentRound >= TOTAL_ROUNDS) {
        setTimeout(() => {
          navigation.replace("Victory", { dungeon });
        }, 1000);
      } else {
        setTimeout(() => {
          setCurrentRound((r) => r + 1);
        }, 1500);
      }
    }
  }, [enemies, roundComplete, currentRound, showRoundBanner, navigation, dungeon]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      playerX.value = Math.max(
        10,
        Math.min(SCREEN_WIDTH - 70, event.absoluteX - 30)
      );
    })
    .onStart(() => {
      playerScale.value = withSpring(1.05);
    })
    .onEnd(() => {
      playerScale.value = withSpring(1);
    });

  const playerAnimatedStyle = useAnimatedStyle(() => ({
    left: playerX.value,
    top: playerY.value,
    transform: [{ scale: playerScale.value }],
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
          colors={["rgba(10,14,39,0.4)", "rgba(10,14,39,0.6)"]}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.hud, { paddingTop: insets.top + Spacing.sm }]}>
          <View style={styles.leftHud}>
            <View style={styles.healthContainer}>
              <ThemedText style={styles.healthLabel}>HP</ThemedText>
              <View style={styles.healthBarBg}>
                <View
                  style={[styles.healthBarFill, { width: `${(health / maxHealth) * 100}%` }]}
                />
              </View>
            </View>
            <ThemedText style={styles.roundText}>
              Round {currentRound}/{TOTAL_ROUNDS}
            </ThemedText>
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
              enemy.health > 0 ? (
                <View
                  key={enemy.id}
                  style={[
                    styles.enemy,
                    {
                      left: enemy.x,
                      top: enemy.y,
                      width: enemy.size,
                      height: enemy.size,
                    },
                  ]}
                >
                  <View style={[styles.enemyHealthBar, { width: enemy.size }]}>
                    <View
                      style={[
                        styles.enemyHealthFill,
                        { 
                          width: `${(enemy.health / enemy.maxHealth) * 100}%`,
                          backgroundColor: enemy.isBoss ? GameColors.warning : GameColors.danger,
                        },
                      ]}
                    />
                  </View>
                  <View 
                    style={[
                      styles.enemyBody, 
                      { 
                        width: enemy.size - 10, 
                        height: enemy.size - 10,
                        borderRadius: enemy.isBoss ? 12 : (enemy.size - 10) / 2,
                        backgroundColor: enemy.isBoss ? GameColors.warning : GameColors.danger,
                        borderColor: enemy.isBoss ? "#CC9900" : "#CC2952",
                      }
                    ]} 
                  >
                    {enemy.isBoss ? (
                      <Feather name="zap" size={32} color={GameColors.background} />
                    ) : null}
                  </View>
                </View>
              ) : null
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

        {showRoundBanner ? (
          <View style={styles.roundBanner}>
            <ThemedText style={styles.roundBannerTitle}>
              {isBossRound ? "BOSS ROUND" : `ROUND ${currentRound}`}
            </ThemedText>
            <ThemedText style={styles.roundBannerSubtitle}>
              {isBossRound ? "Defeat the boss!" : `Defeat ${enemiesPerRound} enemies`}
            </ThemedText>
          </View>
        ) : null}

        {roundComplete && currentRound < TOTAL_ROUNDS ? (
          <View style={styles.roundCompleteBanner}>
            <ThemedText style={styles.roundCompleteText}>Round Complete!</ThemedText>
          </View>
        ) : null}

        {isPaused ? (
          <View style={styles.pauseOverlay}>
            <ThemedText style={styles.pauseTitle}>PAUSED</ThemedText>
            <ThemedText style={styles.pauseInfo}>
              Round {currentRound}/{TOTAL_ROUNDS}
            </ThemedText>
            <View style={styles.pauseButtons}>
              <GameButton onPress={handlePause} variant="primary" size="large">
                Resume
              </GameButton>
              <GameButton onPress={handleExit} variant="danger">
                Exit Dungeon
              </GameButton>
            </View>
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
    alignItems: "flex-start",
    paddingHorizontal: Spacing.md,
    zIndex: 10,
  },
  leftHud: {
    flex: 1,
  },
  healthContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  healthLabel: {
    color: GameColors.textPrimary,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 12,
    marginRight: Spacing.xs,
  },
  healthBarBg: {
    width: 100,
    height: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 5,
    overflow: "hidden",
  },
  healthBarFill: {
    height: "100%",
    backgroundColor: GameColors.success,
    borderRadius: 5,
  },
  roundText: {
    color: GameColors.textSecondary,
    fontFamily: "Rajdhani_500Medium",
    fontSize: 12,
    marginTop: 4,
  },
  scoreContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tokenIcon: {
    width: 18,
    height: 18,
    marginRight: Spacing.xs,
  },
  scoreText: {
    color: GameColors.warning,
    fontFamily: "Rajdhani_700Bold",
    fontSize: 16,
  },
  pauseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.md,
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
    alignItems: "center",
  },
  enemyHealthBar: {
    height: 5,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 3,
    marginBottom: 4,
    overflow: "hidden",
  },
  enemyHealthFill: {
    height: "100%",
    borderRadius: 3,
  },
  enemyBody: {
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  projectile: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GameColors.secondary,
    shadowColor: GameColors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  roundBanner: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,14,39,0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  roundBannerTitle: {
    fontSize: 48,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    textShadowColor: GameColors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  roundBannerSubtitle: {
    fontSize: 18,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    marginTop: Spacing.md,
  },
  roundCompleteBanner: {
    position: "absolute",
    top: "40%",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 50,
  },
  roundCompleteText: {
    fontSize: 32,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.success,
    textShadowColor: GameColors.success,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,14,39,0.95)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
    paddingHorizontal: Spacing.xl,
  },
  pauseTitle: {
    fontSize: 56,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.md,
  },
  pauseInfo: {
    fontSize: 18,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    marginBottom: Spacing["3xl"],
  },
  pauseButtons: {
    width: "100%",
    maxWidth: 280,
    gap: Spacing.lg,
  },
});
