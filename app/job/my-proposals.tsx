import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { Chip } from "@/components/ui/Chip";
import { GlassCard } from "@/components/ui/GlassCard";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { ChevronLeftIcon, MapPinIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useMyProposals } from "@/hooks/useJobs";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import i18n from "@/lib/i18n";
import { formatPrice, getStatusLabel } from "@/lib/utils";

export default function MyProposalsScreen() {
  const { data: proposals, isLoading, error, refetch, isRefetching } = useMyProposals();
  useRefreshOnFocus(refetch);

  return (
    <AppBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("profile.myProposals")}</Text>
          <View style={{ width: 44 }} />
        </View>

        <FlatList
          data={proposals || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.cardWrapper}
              activeOpacity={0.85}
              onPress={() => router.push(`/job/${item.jobId}`)}
            >
              <GlassCard>
                <View style={styles.row}>
                  <View style={styles.info}>
                    <Text style={styles.jobTitle}>{item.job?.title}</Text>
                    <View style={styles.metaItem}>
                      <MapPinIcon size={14} />
                      <Text style={styles.metaText}>{item.job?.city}</Text>
                    </View>
                  </View>
                  <View style={styles.right}>
                    <Chip
                      label={getStatusLabel(item.status)}
                      active
                      variant={item.status === "ACCEPTED" ? "sage" : "sand"}
                    />
                    <Text style={styles.price}>{formatPrice(item.priceEstimate)}</Text>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.sage} />
          }
          ListEmptyComponent={
            <ListStatus
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              emptyText={i18n.t("jobs.noMyProposals")}
            />
          }
        />
      </View>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  headerTitle: { fontSize: 20, fontFamily: Fonts.display, color: Colors.ink },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  cardWrapper: { marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  info: { flex: 1, gap: 4 },
  jobTitle: { fontSize: 15, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, fontFamily: Fonts.body, color: Colors.inkMute },
  right: { alignItems: "flex-end", gap: 6 },
  price: { fontSize: 13, fontFamily: Fonts.bodySemibold, color: Colors.sage },
});
