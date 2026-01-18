import React from "react";
import { StyleSheet, FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";

import { DungeonCard, Dungeon } from "@/components/DungeonCard";
import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing } from "@/constants/theme";
import { useWallet } from "@/context/WalletContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DUNGEONS: Dungeon[] = [
  {
    id: 1,
    name: "Crystal Caverns",
    difficulty: "Easy",
    stage: 1,
    tokenReward: 10,
    isLocked: false,
    backgroundImage: require("../../assets/images/dungeon-bg-1.png"),
  },
  {
    id: 2,
    name: "Shadow Depths",
    difficulty: "Easy",
    stage: 2,
    tokenReward: 15,
    isLocked: false,
    backgroundImage: require("../../assets/images/dungeon-bg-1.png"),
  },
  {
    id: 3,
    name: "Volcanic Ruins",
    difficulty: "Medium",
    stage: 3,
    tokenReward: 25,
    isLocked: false,
    backgroundImage: require("../../assets/images/dungeon-bg-2.png"),
  },
  {
    id: 4,
    name: "Inferno Core",
    difficulty: "Medium",
    stage: 4,
    tokenReward: 35,
    isLocked: true,
    backgroundImage: require("../../assets/images/dungeon-bg-2.png"),
  },
  {
    id: 5,
    name: "Celestial Void",
    difficulty: "Hard",
    stage: 5,
    tokenReward: 50,
    isLocked: true,
    backgroundImage: require("../../assets/images/dungeon-bg-3.png"),
  },
  {
    id: 6,
    name: "Eternal Abyss",
    difficulty: "Hard",
    stage: 6,
    tokenReward: 100,
    isLocked: true,
    backgroundImage: require("../../assets/images/dungeon-bg-3.png"),
  },
];

export default function DungeonSelectionScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const { dungeonProgress } = useWallet();

  const getDungeons = (): Dungeon[] => {
    return DUNGEONS.map((dungeon, index) => {
      if (index === 0) return { ...dungeon, isLocked: false };
      const prevDungeonCompleted = dungeonProgress[DUNGEONS[index - 1].id];
      return {
        ...dungeon,
        isLocked: !prevDungeonCompleted && dungeon.isLocked,
      };
    });
  };

  const handleDungeonPress = (dungeon: Dungeon) => {
    if (!dungeon.isLocked) {
      navigation.navigate("Game", { dungeon });
    }
  };

  const renderDungeon = ({ item, index }: { item: Dungeon; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
      <DungeonCard dungeon={item} onPress={handleDungeonPress} />
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={getDungeons()}
        renderItem={renderDungeon}
        keyExtractor={(item) => item.id.toString()}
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
            <ThemedText style={styles.headerTitle}>Choose Your Dungeon</ThemedText>
            <ThemedText style={styles.headerSubtitle}>
              Complete stages to unlock new challenges
            </ThemedText>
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
});
