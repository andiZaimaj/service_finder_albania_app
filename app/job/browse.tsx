import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView } from "react-native";
import { router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { LoadMoreStatus } from "@/components/ui/LoadMoreStatus";
import { PillButton } from "@/components/ui/PillButton";
import { ChevronLeftIcon, MapPinIcon, CalendarIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { CATEGORIES } from "@/constants/categories";
import { CITIES } from "@/constants/cities";
import { useBrowseJobs } from "@/hooks/useJobs";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { getErrorStatus } from "@/lib/api/errors";
import { getCategoryLabel } from "@/lib/utils";
import i18n from "@/lib/i18n";

export default function BrowseJobsScreen() {
  const [category, setCategory] = useState<string | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const jobs = useBrowseJobs({ category, city });
  useRefreshOnFocus(jobs.refetch);

  // The API only lists jobs for workers on a paid plan.
  const needsPlan = getErrorStatus(jobs.error) === 403;

  return (
    <AppBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("jobs.browseJobs")}</Text>
          <View style={{ width: 44 }} />
        </View>

        {needsPlan ? (
          <View style={styles.needsPlan}>
            <ListStatus isLoading={false} emptyText={i18n.t("jobs.planRequired")} />
            <PillButton
              title={i18n.t("jobs.seePlans")}
              onPress={() => router.push("/subscription/")}
            />
          </View>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.chipRow}
            >
              <Chip label={i18n.t("common.all")} active={!city} onPress={() => setCity(undefined)} />
              {CITIES.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  active={city === c}
                  onPress={() => setCity(city === c ? undefined : c)}
                />
              ))}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.chipRow}
            >
              <Chip
                label={i18n.t("common.all")}
                active={!category}
                variant="sand"
                onPress={() => setCategory(undefined)}
              />
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat.key}
                  label={getCategoryLabel(cat.key)}
                  active={category === cat.key}
                  variant="sand"
                  onPress={() => setCategory(category === cat.key ? undefined : cat.key)}
                />
              ))}
            </ScrollView>

            <FlatList
              data={jobs.items}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.cardWrapper}
                  activeOpacity={0.85}
                  onPress={() => router.push(`/job/${item.id}`)}
                >
                  <GlassCard>
                    <Text style={styles.jobTitle}>{item.title}</Text>
                    <Text style={styles.jobDesc} numberOfLines={2}>{item.description}</Text>
                    <View style={styles.jobMeta}>
                      <Chip label={getCategoryLabel(item.category)} active variant="sage" />
                      <View style={styles.metaItem}>
                        <MapPinIcon size={14} />
                        <Text style={styles.metaText}>{item.city}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <CalendarIcon size={14} />
                        <Text style={styles.metaText}>
                          {i18n.t("jobs.expiresAt")} {new Date(item.expiresAt).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={jobs.isRefreshing}
                  onRefresh={jobs.refetch}
                  tintColor={Colors.sage}
                />
              }
              onEndReached={jobs.loadMore}
              ListEmptyComponent={
                <ListStatus
                  isLoading={jobs.isLoading}
                  error={jobs.error}
                  onRetry={jobs.refetch}
                  emptyText={i18n.t("jobs.noJobs")}
                />
              }
              ListFooterComponent={
                <LoadMoreStatus
                  isLoading={jobs.isLoadingMore}
                  error={jobs.loadMoreError}
                  onRetry={jobs.retryLoadMore}
                />
              }
            />
          </>
        )}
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
  // Without flexGrow: 0 a horizontal list stretches to fill the screen height.
  filterScroll: { flexGrow: 0, flexShrink: 0, marginBottom: 12 },
  chipRow: { gap: 8, paddingHorizontal: 20 },
  needsPlan: { paddingHorizontal: 20, gap: 24 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  cardWrapper: { marginBottom: 12 },
  jobTitle: { fontSize: 16, fontFamily: Fonts.bodySemibold, color: Colors.ink, marginBottom: 4 },
  jobDesc: { fontSize: 13, fontFamily: Fonts.body, color: Colors.inkSoft, marginBottom: 10, lineHeight: 20 },
  jobMeta: { flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, fontFamily: Fonts.body, color: Colors.inkMute },
});
