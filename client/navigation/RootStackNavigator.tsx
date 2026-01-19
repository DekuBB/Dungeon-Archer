import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainMenuScreen from "@/screens/MainMenuScreen";
import WalletConnectScreen from "@/screens/WalletConnectScreen";
import DungeonSelectionScreen from "@/screens/DungeonSelectionScreen";
import GameScreen from "@/screens/GameScreen";
import VictoryScreen from "@/screens/VictoryScreen";
import DefeatScreen from "@/screens/DefeatScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import LeaderboardScreen from "@/screens/LeaderboardScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Dungeon } from "@/components/DungeonCard";

export type RootStackParamList = {
  MainMenu: undefined;
  WalletConnect: undefined;
  DungeonSelection: undefined;
  Game: { dungeon: Dungeon };
  Victory: { dungeon: Dungeon };
  Defeat: { dungeon: Dungeon };
  Profile: undefined;
  Leaderboard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator
      screenOptions={screenOptions}
      initialRouteName="MainMenu"
    >
      <Stack.Screen
        name="MainMenu"
        component={MainMenuScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WalletConnect"
        component={WalletConnectScreen}
        options={{
          presentation: "modal",
          headerTitle: "Connect Wallet",
        }}
      />
      <Stack.Screen
        name="DungeonSelection"
        component={DungeonSelectionScreen}
        options={{
          headerTitle: "Select Dungeon",
        }}
      />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Victory"
        component={VictoryScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Defeat"
        component={DefeatScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerTitle: "Profile",
        }}
      />
      <Stack.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{
          headerTitle: "Leaderboard",
        }}
      />
    </Stack.Navigator>
  );
}
