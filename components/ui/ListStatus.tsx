import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { PillButton } from "./PillButton";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { getErrorMessage } from "@/lib/api/errors";
import i18n from "@/lib/i18n";

interface ListStatusProps {
  isLoading: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyText?: string;
  icon?: React.ReactNode;
}

/** What a screen shows while it has no data: loading, a failed request, or nothing to list. */
export function ListStatus({ isLoading, error, onRetry, emptyText, icon }: ListStatusProps) {
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>{i18n.t("common.loading")}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>{getErrorMessage(error)}</Text>
        {onRetry && (
          <PillButton title={i18n.t("common.retry")} variant="outline" size="sm" onPress={onRetry} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {icon}
      <Text style={styles.text}>{emptyText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
    gap: 16,
  },
  text: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: Colors.inkMute,
    textAlign: "center",
  },
});
