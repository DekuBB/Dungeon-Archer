import React from "react";
import { StyleSheet, View, Image, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { GameButton } from "@/components/GameButton";
import { TokenDisplay } from "@/components/TokenDisplay";
import { WalletPill } from "@/components/WalletPill";
import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MainMenuScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { isConnected } = useWallet();

  const handleStartDungeon = () => {
    if (isConnected) {
      navigation.navigate("DungeonSelection");
    } else {
      navigation.navigate("WalletConnect");
    }
  };

  const handleProfile = () => {
    navigation.navigate("Profile");
  };

  const handleLeaderboard = () => {
    navigation.navigate("Leaderboard");
  };

  const handleWalletPress = () => {
    if (isConnected) {
      navigation.navigate("Profile");
    } else {
      navigation.navigate("WalletConnect");
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/dungeon-bg-3.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(10,14,39,0.7)", "rgba(10,14,39,0.95)"]}
          style={StyleSheet.absoluteFill}
        />
      </ImageBackground>

      <View style={[styles.content, { paddingTop: insets.top + Spacing.xl }]}>
        <Animated.View 
          entering={FadeInDown.delay(100).springify()}
          style={styles.header}
        >
          <WalletPill onPress={handleWalletPress} />
          <TokenDisplay compact />
        </Animated.View>

        <View style={styles.heroSection}>
          <Animated.View entering={FadeInUp.delay(200).springify()}>
            <Image
              source={require("../../assets/images/player-character.png")}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).springify()}>
            <ThemedText style={styles.title}>DUNGEON ARCHER</ThemedText>
            <ThemedText style={styles.subtitle}>Earn Tokens. Conquer Dungeons.</ThemedText>
          </Animated.View>
        </View>

        <Animated.View 
          entering={FadeInUp.delay(400).springify()}
          style={[styles.buttons, { paddingBottom: insets.bottom + Spacing.xl }]}
        >
          <GameButton
            onPress={handleStartDungeon}
            variant="primary"
            size="large"
            style={styles.mainButton}
          >
            {isConnected ? "Start Dungeon" : "Connect & Play"}
          </GameButton>

          <View style={styles.secondaryButtons}>
            <GameButton
              onPress={handleProfile}
              variant="ghost"
              style={styles.secondaryButton}
            >
              Profile
            </GameButton>
            <GameButton
              onPress={handleLeaderboard}
              variant="ghost"
              style={styles.secondaryButton}
            >
              Leaderboard
            </GameButton>
          </View>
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
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heroImage: {
    width: 280,
    height: 320,
    marginBottom: Spacing["2xl"],
  },
  title: {
    fontSize: 42,
    fontFamily: "Rajdhani_700Bold",
    color: GameColors.textPrimary,
    textAlign: "center",
    textShadowColor: GameColors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Rajdhani_500Medium",
    color: GameColors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  buttons: {
    gap: Spacing.lg,
  },
  mainButton: {
    width: "100%",
  },
  secondaryButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
  },
});
