import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import i18n from "@/lib/i18n";

type Locale = "en" | "sq";

const LANGUAGE_KEY = "sf_language";

interface LanguageState {
  locale: Locale;
  isLoaded: boolean;
  setLocale: (locale: Locale) => void;
  loadLocale: () => Promise<void>;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  locale: "en",
  isLoaded: false,

  setLocale: (locale) => {
    i18n.locale = locale;
    set({ locale });
    AsyncStorage.setItem(LANGUAGE_KEY, locale);
  },

  /** Uses the language picked earlier, or the phone's language on first launch. */
  loadLocale: async () => {
    const saved = await AsyncStorage.getItem(LANGUAGE_KEY).catch(() => null);
    const device = getLocales()[0]?.languageCode;
    const locale: Locale = (saved ?? device) === "sq" ? "sq" : "en";
    i18n.locale = locale;
    set({ locale, isLoaded: true });
  },
}));
