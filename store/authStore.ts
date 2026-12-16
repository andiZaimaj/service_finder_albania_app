import { create } from "zustand";
import type { User } from "@/types/api";
import { queryClient } from "@/lib/queryClient";
import {
  saveTokens,
  saveUser,
  clearSession,
  getAccessToken,
  getRefreshToken,
  getUser,
} from "@/lib/secureStorage";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
}

interface AuthActions {
  login: (accessToken: string, refreshToken: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  setUser: (user: User) => void;
  setGuest: (isGuest: boolean) => void;
  loadStoredAuth: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isLoading: true,
  isGuest: false,

  login: async (accessToken, refreshToken, user) => {
    await Promise.all([saveTokens(accessToken, refreshToken), saveUser(user)]);
    set({ accessToken, refreshToken, user, isGuest: false });
  },

  logout: async () => {
    await clearSession();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isGuest: false,
    });
    // The next person to sign in on this phone must not see cached data.
    queryClient.clear();
  },

  setTokens: async (accessToken, refreshToken) => {
    await saveTokens(accessToken, refreshToken);
    set({ accessToken, refreshToken });
  },

  setUser: (user) => set({ user }),

  setGuest: (isGuest) => set({ isGuest }),

  setLoading: (isLoading) => set({ isLoading }),

  loadStoredAuth: async () => {
    try {
      const [accessToken, refreshToken, user] = await Promise.all([
        getAccessToken(),
        getRefreshToken(),
        getUser(),
      ]);
      if (accessToken && refreshToken && user) {
        set({ accessToken, refreshToken, user });
      }
    } finally {
      set({ isLoading: false });
    }
  },
}));
