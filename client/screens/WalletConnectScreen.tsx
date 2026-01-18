import React, { useState } from "react";
import { StyleSheet, View, Pressable, TextInput, Alert, Platform } from "react-native";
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

export default function WalletConnectScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const { connectWallet, isBaseApp, isFarcaster } = useWallet();
  const [isConnecting, setIsConnecting] = useState(false);
  const [farcasterUsername, setFarcasterUsername] = useState("");

  const generateMockAddress = () => {
    const chars = "0123456789abcdef";
    let address = "0x";
    for (let i = 0; i < 40; i++) {
      address += chars[Math.floor(Math.random() * chars.length)];
    }
    return address;
  };

  const handleWalletConnect = async () => {
    setIsConnecting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setTimeout(async () => {
      const mockAddress = generateMockAddress();
      await connectWallet("walletconnect", mockAddress);
      setIsConnecting(false);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    }, 1500);
  };

  const handleFarcasterConnect = async () => {
    if (!farcasterUsername.trim()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsConnecting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setTimeout(async () => {
      const mockAddress = generateMockAddress();
      const mockFid = Math.floor(Math.random() * 100000) + 1000;
      await connectWallet("farcaster", mockAddress, {
        fid: mockFid,
        username: farcasterUsername.trim(),
      });
      setIsConnecting(false);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    }, 1500);
  };

  return (
    <View style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.content}
      >
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={[GameColors.primary, GameColors.secondary]}
            style={styles.iconGradient}
          >
            <Feather name="link" size={32} color={GameColors.textPrimary} />
          </LinearGradient>
        </View>

        <ThemedText style={styles.title}>Connect Your Wallet</ThemedText>
        <ThemedText style={styles.subtitle}>
          Link your wallet to start earning tokens in dungeons
        </ThemedText>

        <View style={styles.options}>
          <Pressable 
            style={styles.optionCard}
            onPress={handleWalletConnect}
            disabled={isConnecting}
          >
            <View style={styles.optionIcon}>
              <Feather name="smartphone" size={24} color={GameColors.primary} />
            </View>
            <View style={styles.optionContent}>
              <ThemedText style={styles.optionTitle}>WalletConnect</ThemedText>
              <ThemedText style={styles.optionDescription}>
                Connect with MetaMask, Rainbow, or other wallets
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={GameColors.textSecondary} />
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <ThemedText style={styles.dividerText}>OR</ThemedText>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.farcasterSection}>
            <View style={styles.optionIcon}>
              <Feather name="at-sign" size={24} color={GameColors.secondary} />
            </View>
            <View style={styles.farcasterContent}>
              <ThemedText style={styles.optionTitle}>Farcaster</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="Enter your username"
                placeholderTextColor={GameColors.textSecondary}
                value={farcasterUsername}
                onChangeText={setFarcasterUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <GameButton
            onPress={handleFarcasterConnect}
            variant="secondary"
            disabled={isConnecting || !farcasterUsername.trim()}
            style={styles.connectButton}
          >
            {isConnecting ? "Connecting..." : "Sign in with Farcaster"}
          </GameButton>
        </View>
      </Animated.View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <ThemedText style={styles.footerText}>
          By connecting, you agree to the Terms of Service
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    paddingHorizontal: Spacing.xl,
  },
  content: {
    flex: 1,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing["3xl"],
  },
  options: {
    gap: Spacing.lg,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    backgroundColor: GameColors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  optionDescription: {
    fontSize: 14,
    fontFamily: "Rajdhani_400Regular",
    color: GameColors.textSecondary,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: GameColors.surfaceLight,
  },
  dividerText: {
    color: GameColors.textSecondary,
    fontSize: 12,
    fontFamily: "Rajdhani_500Medium",
    marginHorizontal: Spacing.lg,
  },
  farcasterSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: GameColors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: GameColors.surfaceLight,
  },
  farcasterContent: {
    flex: 1,
  },
  input: {
    backgroundColor: GameColors.surfaceLight,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    color: GameColors.textPrimary,
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    marginTop: Spacing.sm,
  },
  connectButton: {
    marginTop: Spacing.md,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    fontFamily: "Rajdhani_400Regular",
    color: GameColors.textSecondary,
    textAlign: "center",
  },
});
