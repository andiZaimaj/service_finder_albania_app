import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { GlassCard } from "./GlassCard";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";

interface ActionCardProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onPress: () => void;
}

/** Shortcut tile on the home screen. Two fit next to each other. */
export function ActionCard({ title, subtitle, icon, onPress }: ActionCardProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.wrapper}>
      <GlassCard style={styles.card} padding={14}>
        {icon}
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexGrow: 1,
    flexBasis: "45%",
  },
  card: {
    flexGrow: 1,
    gap: 6,
  },
  title: {
    fontSize: 14,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: Fonts.body,
    color: Colors.inkMute,
  },
});
