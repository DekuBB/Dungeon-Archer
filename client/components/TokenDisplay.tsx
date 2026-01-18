import React from "react";
import { StyleSheet, View, Image } from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withSequence,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";

interface TokenDisplayProps {
  compact?: boolean;
}

export function TokenDisplay({ compact = false }: TokenDisplayProps) {
  const { tokenBalance } = useWallet();
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSequence(
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
  }, [tokenBalance]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, compact && styles.compact, animatedStyle]}>
      <Image
        source={require("../../assets/images/token-icon.png")}
        style={[styles.icon, compact && styles.iconCompact]}
        resizeMode="contain"
      />
      <ThemedText style={[styles.balance, compact && styles.balanceCompact]}>
        {tokenBalance.toLocaleString()}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: GameColors.warning,
  },
  compact: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: Spacing.sm,
  },
  iconCompact: {
    width: 18,
    height: 18,
  },
  balance: {
    color: GameColors.warning,
    fontWeight: "700",
    fontSize: 18,
    fontFamily: "Rajdhani_700Bold",
  },
  balanceCompact: {
    fontSize: 14,
  },
});
