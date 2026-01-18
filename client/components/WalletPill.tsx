import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";

interface WalletPillProps {
  onPress?: () => void;
}

export function WalletPill({ onPress }: WalletPillProps) {
  const { isConnected, address, walletType, farcasterUsername } = useWallet();

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <Pressable style={styles.disconnected} onPress={handlePress}>
        <Feather name="link" size={16} color={GameColors.textSecondary} />
        <ThemedText style={styles.disconnectedText}>Connect Wallet</ThemedText>
      </Pressable>
    );
  }

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <View style={styles.indicator} />
      <ThemedText style={styles.address}>
        {walletType === "farcaster" && farcasterUsername
          ? `@${farcasterUsername}`
          : address
            ? truncateAddress(address)
            : "Connected"}
      </ThemedText>
      <Feather name="chevron-down" size={14} color={GameColors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
  },
  disconnected: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: GameColors.primary,
    gap: Spacing.sm,
  },
  disconnectedText: {
    color: GameColors.primary,
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GameColors.success,
    marginRight: Spacing.sm,
  },
  address: {
    color: GameColors.textPrimary,
    fontSize: 14,
    fontFamily: "Rajdhani_500Medium",
    marginRight: Spacing.xs,
  },
});
