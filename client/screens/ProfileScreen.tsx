import React from "react";
import { StyleSheet, View, Image, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameButton } from "@/components/GameButton";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const {
    isConnected,
    address,
    walletType,
    farcasterUsername,
    tokenBalance,
    dungeonProgress,
    disconnectWallet,
  } = useWallet();

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  const completedDungeons = Object.values(dungeonProgress).filter(Boolean).length;

  const handleDisconnect = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await disconnectWallet();
    navigation.navigate("MainMenu");
  };

  const handleConnectWallet = () => {
    navigation.navigate("WalletConnect");
  };

  if (!isConnected) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
        <View style={styles.emptyState}>
          <Image
            source={require("../../assets/images/locked-icon.png")}
            style={styles.emptyIcon}
            resizeMode="contain"
          />
          <ThemedText style={styles.emptyTitle}>No Wallet Connected</ThemedText>
          <ThemedText style={styles.emptyDescription}>
            Connect your wallet to view your profile and track your progress
          </ThemedText>
          <GameButton
            onPress={handleConnectWallet}
            variant="primary"
            style={styles.connectButton}
          >
            Connect Wallet
          </GameButton>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.delay(100).springify()}>
        <View style={styles.avatarSection}>
          <LinearGradient
            colors={[GameColors.primary, GameColors.secondary]}
            style={styles.avatarGradient}
          >
            <Image
              source={require("../../assets/images/player-character.png")}
              style={styles.avatar}
              resizeMode="contain"
            />
          </LinearGradient>

          <ThemedText style={styles.username}>
            {walletType === "farcaster" && farcasterUsername
              ? `@${farcasterUsername}`
              : "Dungeon Archer"}
          </ThemedText>

          <View style={styles.addressPill}>
            <View style={styles.connectionIndicator} />
            <ThemedText style={styles.addressText}>
              {address ? truncateAddress(address) : "Connected"}
            </ThemedText>
            <ThemedText style={styles.walletType}>
              {walletType === "farcaster" ? "Farcaster" : "WalletConnect"}
            </ThemedText>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).springify()}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Image
              source={require("../../assets/images/token-icon.png")}
              style={styles.statIcon}
            />
            <ThemedText style={styles.statValue}>{tokenBalance}</ThemedText>
            <ThemedText style={styles.statLabel}>Tokens Earned</ThemedText>
          </View>

          <View style={styles.statCard}>
            <Feather name="shield" size={32} color={GameColors.success} />
            <ThemedText style={styles.statValue}>{completedDungeons}</ThemedText>
            <ThemedText style={styles.statLabel}>Dungeons Cleared</ThemedText>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).springify()}>
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Achievements</ThemedText>
          <View style={styles.achievementsGrid}>
            <View style={[styles.achievement, completedDungeons >= 1 && styles.achievementUnlocked]}>
              <Feather
                name="award"
                size={24}
                color={completedDungeons >= 1 ? GameColors.warning : GameColors.textSecondary}
              />
              <ThemedText style={styles.achievementText}>First Blood</ThemedText>
            </View>
            <View style={[styles.achievement, completedDungeons >= 3 && styles.achievementUnlocked]}>
              <Feather
                name="zap"
                size={24}
                color={completedDungeons >= 3 ? GameColors.warning : GameColors.textSecondary}
              />
              <ThemedText style={styles.achievementText}>Dungeon Hunter</ThemedText>
            </View>
            <View style={[styles.achievement, tokenBalance >= 100 && styles.achievementUnlocked]}>
              <Feather
                name="dollar-sign"
                size={24}
                color={tokenBalance >= 100 ? GameColors.warning : GameColors.textSecondary}
              />
              <ThemedText style={styles.achievementText}>Token Collector</ThemedText>
            </View>
            <View style={[styles.achievement, completedDungeons >= 6 && styles.achievementUnlocked]}>
              <Feather
                name="star"
                size={24}
                color={completedDungeons >= 6 ? GameColors.warning : GameColors.textSecondary}
              />
              <ThemedText style={styles.achievementText}>Dungeon Master</ThemedText>
            </View>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).springify()}>
        <GameButton
          onPress={handleDisconnect}
          variant="danger"
          style={styles.disconnectButton}
        >
          Disconnect Wallet
        </GameButton>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    opacity: 0.5,
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.md,
  },
  emptyDescription: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  connectButton: {
    width: "100%",
    maxWidth: 280,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatarGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
  username: {
    fontSize: 28,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  addressPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  connectionIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GameColors.success,
  },
  addressText: {
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textPrimary,
  },
  walletType: {
    fontSize: 12,
    fontFamily: "Rajdhani_400Regular",
    color: GameColors.textSecondary,
  },
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing["2xl"],
  },
  statCard: {
    flex: 1,
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
  },
  statIcon: {
    width: 32,
    height: 32,
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 32,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textAlign: "center",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.lg,
  },
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  achievement: {
    width: "47%",
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
    opacity: 0.5,
  },
  achievementUnlocked: {
    opacity: 1,
    borderColor: GameColors.warning,
  },
  achievementText: {
    fontSize: 12,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: "center",
  },
  disconnectButton: {
    marginTop: Spacing.lg,
  },
});
