import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { GlassCard } from "./GlassCard";
import { Avatar } from "./Avatar";
import { Stars } from "./Stars";
import { Chip } from "./Chip";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { formatPrice, getCategoryLabel, getFullName } from "@/lib/utils";
import i18n from "@/lib/i18n";
import type { Worker } from "@/types/api";
import { useLanguageStore } from "@/store/languageStore";

interface WorkerCardProps {
  worker: Worker;
}

export function WorkerCard({ worker }: WorkerCardProps) {
  // Re-render the labels when the language changes.
  useLanguageStore((s) => s.locale);

  const summary = [worker.categories.map(getCategoryLabel).join(", "), worker.cities.join(", ")]
    .filter(Boolean)
    .join(" · ");
  const isTopRated = worker.rating >= 4.7;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(`/worker/${worker.id}`)}
    >
      <GlassCard>
        <View style={styles.row}>
          <Avatar name={getFullName(worker.user)} size={52} />
          <View style={styles.info}>
            <Text style={styles.name}>{getFullName(worker.user)}</Text>
            {summary !== "" && <Text style={styles.metaText}>{summary}</Text>}
            {worker.reviewCount > 0 ? (
              <View style={styles.ratingRow}>
                <Stars rating={worker.rating} size={14} />
                <Text style={styles.ratingText}>{worker.rating.toFixed(1)}</Text>
                <Text style={styles.reviewCount}>({worker.reviewCount})</Text>
              </View>
            ) : (
              <Text style={styles.reviewCount}>{i18n.t("worker.noReviews")}</Text>
            )}
          </View>
        </View>

        {(worker.verified || isTopRated || worker.startsAt != null) && (
          <View style={styles.footer}>
            <View style={styles.chips}>
              {worker.verified && <Chip label={i18n.t("worker.verified")} variant="sage" active />}
              {isTopRated && <Chip label={i18n.t("worker.topRated")} variant="sand" active />}
            </View>
            {worker.startsAt != null && (
              <Text style={styles.price}>{formatPrice(worker.startsAt)}</Text>
            )}
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 14,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    color: Colors.ink,
    fontFamily: Fonts.bodySemibold,
  },
  metaText: {
    fontSize: 13,
    color: Colors.inkSoft,
    fontFamily: Fonts.body,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 13,
    color: Colors.ink,
    fontFamily: Fonts.bodySemibold,
  },
  reviewCount: {
    fontSize: 12,
    color: Colors.inkMute,
    fontFamily: Fonts.body,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  chips: {
    flexDirection: "row",
    gap: 6,
  },
  price: {
    fontSize: 15,
    color: Colors.sage,
    fontFamily: Fonts.bodySemibold,
  },
});
