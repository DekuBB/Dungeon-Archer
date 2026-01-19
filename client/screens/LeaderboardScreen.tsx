import React from "react";
import { StyleSheet, View, FlatList, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

interface LeaderboardEntry {
  id: string;
  rank: number;
  username: string;
  address: string;
  tokens: number;
  dungeonsCleared: number;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { id: "1", rank: 1, username: "CryptoArcher", address: "0x1a2b...3c4d", tokens: 2500, dungeonsCleared: 24 },
  { id: "2", rank: 2, username: "DungeonSlayer", address: "0x5e6f...7g8h", tokens: 2100, dungeonsCleared: 20 },
  { id: "3", rank: 3, username: "TokenHunter", address: "0x9i0j...1k2l", tokens: 1850, dungeonsCleared: 18 },
  { id: "4", rank: 4, username: "VoidWalker", address: "0x3m4n...5o6p", tokens: 1600, dungeonsCleared: 15 },
  { id: "5", rank: 5, username: "BaseWarrior", address: "0x7q8r...9s0t", tokens: 1400, dungeonsCleared: 14 },
  { id: "6", rank: 6, username: "FarcasterFan", address: "0xab12...cd34", tokens: 1200, dungeonsCleared: 12 },
  { id: "7", rank: 7, username: "CrystalMage", address: "0xef56...gh78", tokens: 1000, dungeonsCleared: 10 },
  { id: "8", rank: 8, username: "InfernoKing", address: "0xij90...kl12", tokens: 850, dungeonsCleared: 8 },
  { id: "9", rank: 9, username: "ShadowHunter", address: "0xmn34...op56", tokens: 700, dungeonsCleared: 7 },
  { id: "10", rank: 10, username: "EternalBow", address: "0xqr78...st90", tokens: 550, dungeonsCleared: 6 },
];

function getRankColor(rank: number): string {
  switch (rank) {
    case 1:
      return "#FFD700";
    case 2:
      return "#C0C0C0";
    case 3:
      return "#CD7F32";
    default:
      return GameColors.textSecondary;
  }
}

function getRankIcon(rank: number): string {
  switch (rank) {
    case 1:
      return "award";
    case 2:
      return "award";
    case 3:
      return "award";
    default:
      return "user";
  }
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();

  const renderItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <View style={[styles.entryCard, item.rank <= 3 && styles.topThreeCard]}>
        <View style={[styles.rankBadge, { backgroundColor: item.rank <= 3 ? getRankColor(item.rank) : GameColors.surfaceLight }]}>
          {item.rank <= 3 ? (
            <Feather name={getRankIcon(item.rank) as any} size={16} color={GameColors.background} />
          ) : (
            <ThemedText style={styles.rankNumber}>{item.rank}</ThemedText>
          )}
        </View>

        <View style={styles.userInfo}>
          <ThemedText style={styles.username}>{item.username}</ThemedText>
          <ThemedText style={styles.address}>{item.address}</ThemedText>
        </View>

        <View style={styles.stats}>
          <View style={styles.statRow}>
            <Image
              source={require("../../assets/images/token-icon.png")}
              style={styles.tokenIcon}
            />
            <ThemedText style={styles.tokenAmount}>{item.tokens.toLocaleString()}</ThemedText>
          </View>
          <ThemedText style={styles.dungeonsStat}>
            {item.dungeonsCleared} cleared
          </ThemedText>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_LEADERBOARD}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText style={styles.headerTitle}>Top Archers</ThemedText>
            <ThemedText style={styles.headerSubtitle}>
              Compete for glory and tokens
            </ThemedText>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="users" size={48} color={GameColors.textSecondary} />
            <ThemedText style={styles.emptyText}>No players yet</ThemedText>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    marginBottom: Spacing["2xl"],
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
  },
  entryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
  },
  topThreeCard: {
    borderColor: GameColors.warning,
    borderWidth: 2,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  rankNumber: {
    fontSize: 14,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: 2,
  },
  address: {
    fontSize: 12,
    fontFamily: "Rajdhani_400Regular",
    color: GameColors.textSecondary,
  },
  stats: {
    alignItems: "flex-end",
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  tokenIcon: {
    width: 18,
    height: 18,
    marginRight: Spacing.xs,
  },
  tokenAmount: {
    fontSize: 16,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.warning,
  },
  dungeonsStat: {
    fontSize: 12,
    fontFamily: "Rajdhani_400Regular",
    color: GameColors.textSecondary,
    marginTop: 2,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    marginTop: Spacing.lg,
  },
});
