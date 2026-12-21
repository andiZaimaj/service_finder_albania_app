import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { PillButton } from "./PillButton";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { getErrorMessage } from "@/lib/api/errors";
import i18n from "@/lib/i18n";

interface LoadMoreStatusProps {
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}

/** The end of a paged list: loading the next page, or a way to retry it. */
export function LoadMoreStatus({ isLoading, error, onRetry }: LoadMoreStatusProps) {
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={Colors.sage} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>{getErrorMessage(error)}</Text>
        <PillButton title={i18n.t("common.retry")} variant="outline" size="sm" onPress={onRetry} />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: 12, paddingVertical: 16 },
  text: { fontSize: 14, fontFamily: Fonts.body, color: Colors.inkMute, textAlign: "center" },
});
