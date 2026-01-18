import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

type WalletType = "walletconnect" | "farcaster" | null;

interface WalletState {
  isConnected: boolean;
  address: string | null;
  walletType: WalletType;
  farcasterFid: number | null;
  farcasterUsername: string | null;
  tokenBalance: number;
  dungeonProgress: Record<number, boolean>;
}

interface WalletContextType extends WalletState {
  connectWallet: (type: WalletType, address: string, farcasterData?: { fid: number; username: string }) => Promise<void>;
  disconnectWallet: () => Promise<void>;
  addTokens: (amount: number) => Promise<void>;
  completeDungeon: (dungeonId: number) => Promise<void>;
  isBaseApp: boolean;
  isFarcaster: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const STORAGE_KEY = "@archero_wallet_state";

const detectPlatform = () => {
  if (Platform.OS !== "web") {
    return { isBaseApp: false, isFarcaster: false };
  }
  
  const hostname = typeof window !== "undefined" ? window.location.hostname : "";
  const isBaseApp = hostname.includes("base.app") || hostname.includes("localhost");
  const isFarcaster = hostname.includes("farcaster.xyz") || hostname.includes("warpcast");
  
  return { isBaseApp: !isFarcaster, isFarcaster };
};

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    address: null,
    walletType: null,
    farcasterFid: null,
    farcasterUsername: null,
    tokenBalance: 0,
    dungeonProgress: {},
  });

  const { isBaseApp, isFarcaster } = detectPlatform();

  useEffect(() => {
    loadWalletState();
  }, []);

  const loadWalletState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setState(parsed);
      }
    } catch (error) {
      console.error("Failed to load wallet state:", error);
    }
  };

  const saveWalletState = async (newState: WalletState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (error) {
      console.error("Failed to save wallet state:", error);
    }
  };

  const connectWallet = useCallback(async (
    type: WalletType,
    address: string,
    farcasterData?: { fid: number; username: string }
  ) => {
    const newState: WalletState = {
      ...state,
      isConnected: true,
      address,
      walletType: type,
      farcasterFid: farcasterData?.fid || null,
      farcasterUsername: farcasterData?.username || null,
    };
    setState(newState);
    await saveWalletState(newState);
  }, [state]);

  const disconnectWallet = useCallback(async () => {
    const newState: WalletState = {
      isConnected: false,
      address: null,
      walletType: null,
      farcasterFid: null,
      farcasterUsername: null,
      tokenBalance: 0,
      dungeonProgress: {},
    };
    setState(newState);
    await saveWalletState(newState);
  }, []);

  const addTokens = useCallback(async (amount: number) => {
    const newState = {
      ...state,
      tokenBalance: state.tokenBalance + amount,
    };
    setState(newState);
    await saveWalletState(newState);
  }, [state]);

  const completeDungeon = useCallback(async (dungeonId: number) => {
    const newState = {
      ...state,
      dungeonProgress: {
        ...state.dungeonProgress,
        [dungeonId]: true,
      },
    };
    setState(newState);
    await saveWalletState(newState);
  }, [state]);

  return (
    <WalletContext.Provider
      value={{
        ...state,
        connectWallet,
        disconnectWallet,
        addTokens,
        completeDungeon,
        isBaseApp,
        isFarcaster,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
