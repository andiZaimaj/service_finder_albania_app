import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView } from "react-native";
import { router } from "expo-router";
import { ActionCard } from "@/components/ui/ActionCard";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { Avatar } from "@/components/ui/Avatar";
import { WorkerCard } from "@/components/ui/WorkerCard";
import { Field } from "@/components/ui/Field";
import { ListStatus } from "@/components/ui/ListStatus";
import { LoadMoreStatus } from "@/components/ui/LoadMoreStatus";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import {
  SearchIcon,
  BellIcon,
  LockIcon,
  BriefcaseIcon,
  CheckIcon,
  PlusIcon,
  SendIcon,
  UserIcon,
} from "@/components/ui/SvgIcons";
import { getCategoryLabel, getFullName } from "@/lib/utils";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { CATEGORIES } from "@/constants/categories";
import { CITIES } from "@/constants/cities";
import { useAuthStore } from "@/store/authStore";
import { useLanguageStore } from "@/store/languageStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { useMySubscription } from "@/hooks/useSubscription";
import { useMyWorkerProfile, useWorkers } from "@/hooks/useWorkers";
import i18n from "@/lib/i18n";

function WorkerDashboard() {
  const { data: subscription, isSuccess: hasPlanInfo, refetch: refetchPlan } = useMySubscription();
  const { data: profile } = useMyWorkerProfile();
  useRefreshOnFocus(refetchPlan);

  const isProfileIncomplete =
    !!profile && (profile.categories.length === 0 || profile.cities.length === 0);
  let planName = i18n.t("subscription.noPlan");
  if (subscription) {
    planName = i18n.t(subscription.tier === "PRO" ? "subscription.pro" : "subscription.basic");
    if (subscription.isPaused) planName += ` · ${i18n.t("subscription.paused")}`;
  }

  return (
    <View style={styles.dashboardContainer}>
      <Text style={styles.dashboardTitle}>{i18n.t("home.workerDashboard")}</Text>
      {isProfileIncomplete && (
        <TouchableOpacity onPress={() => router.push("/profile/edit")} activeOpacity={0.8}>
          <GlassCard style={styles.completeProfile}>
            <Text style={styles.completeTitle}>{i18n.t("home.completeProfile")}</Text>
            <Text style={styles.completeHint}>{i18n.t("home.completeProfileHint")}</Text>
          </GlassCard>
        </TouchableOpacity>
      )}
      <View style={styles.dashboardCards}>
        <ActionCard
          title={i18n.t("profile.browseJobs")}
          icon={<BriefcaseIcon color={Colors.sage} />}
          onPress={() => router.push("/job/browse")}
        />
        <ActionCard
          title={i18n.t("profile.myProposals")}
          icon={<SendIcon color={Colors.sage} />}
          onPress={() => router.push("/job/my-proposals")}
        />
        <ActionCard
          title={i18n.t("profile.mySubscription")}
          subtitle={hasPlanInfo ? planName : undefined}
          icon={<CheckIcon color={Colors.sage} />}
          onPress={() => router.push("/subscription/")}
        />
        <ActionCard
          title={i18n.t("profile.editProfile")}
          icon={<UserIcon color={Colors.sage} />}
          onPress={() => router.push("/profile/edit")}
        />
      </View>
    </View>
  );
}

function AdminActions() {
  return (
    <View style={styles.dashboardCards}>
      <ActionCard
        title={i18n.t("admin.checkIds")}
        icon={<CheckIcon color={Colors.sage} />}
        onPress={() => router.push("/admin/ids")}
      />
    </View>
  );
}

function ClientActions() {
  return (
    <View style={styles.dashboardCards}>
      <ActionCard
        title={i18n.t("jobs.postJob")}
        icon={<PlusIcon color={Colors.sage} />}
        onPress={() => router.push("/job/create")}
      />
      <ActionCard
        title={i18n.t("jobs.myJobs")}
        icon={<BriefcaseIcon color={Colors.sage} />}
        onPress={() => router.push("/job/my-jobs")}
      />
    </View>
  );
}

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const isGuest = useAuthStore((s) => s.isGuest);
  // Re-render the labels when the language changes.
  useLanguageStore((s) => s.locale);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedCity, setSelectedCity] = useState<string | undefined>();

  const searchTerm = useDebouncedValue(search.trim());
  const workers = useWorkers({
    category: selectedCategory,
    city: selectedCity,
    search: searchTerm || undefined,
  });

  const isLoggedIn = !!user && !isGuest;
  const isWorker = user?.role === "WORKER";
  const isAdmin = user?.role === "ADMIN";

  return (
    <AppBackground>
      <FlatList
        data={workers.items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <WorkerCard worker={item} />
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={workers.isRefreshing}
            onRefresh={workers.refetch}
            tintColor={Colors.sage}
          />
        }
        onEndReached={workers.loadMore}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            {/* Top bar */}
            <View style={styles.topBar}>
              {isLoggedIn ? (
                <View style={styles.greetingRow}>
                  <Avatar name={getFullName(user)} size={40} />
                  <View style={styles.greetingText}>
                    <Text style={styles.greeting}>
                      {i18n.t("home.greeting")} {user.firstName}
                    </Text>
                    <Text style={styles.subtitle}>
                      {i18n.t(isWorker ? "home.subtitleWorker" : "home.subtitle")}
                    </Text>
                  </View>
                </View>
              ) : (
                <View>
                  <Text style={styles.guestLabel}>{i18n.t("home.browsingGuest")}</Text>
                  <Text style={styles.brandTitle}>Service Finder</Text>
                </View>
              )}
              {isLoggedIn ? (
                <IconButton onPress={() => router.push("/notifications/")}>
                  <BellIcon color={Colors.ink} />
                </IconButton>
              ) : (
                <PillButton
                  title={i18n.t("home.signIn")}
                  variant="outline"
                  size="sm"
                  onPress={() => router.push("/(auth)/login")}
                />
              )}
            </View>

            {/* Shortcuts for the signed-in role */}
            {isLoggedIn &&
              (isAdmin ? <AdminActions /> : isWorker ? <WorkerDashboard /> : <ClientActions />)}

            {/* Search */}
            <Field
              placeholder={i18n.t("home.search")}
              icon={<SearchIcon />}
              value={search}
              onChangeText={setSearch}
              maxLength={100}
              returnKeyType="search"
            />

            {/* City chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={styles.chipRow}
            >
              <Chip
                label={i18n.t("common.all")}
                active={!selectedCity}
                onPress={() => setSelectedCity(undefined)}
              />
              {CITIES.map((city) => (
                <Chip
                  key={city}
                  label={city}
                  active={selectedCity === city}
                  onPress={() => setSelectedCity(selectedCity === city ? undefined : city)}
                />
              ))}
            </ScrollView>

            {/* Category chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={styles.chipRow}
            >
              <Chip
                label={i18n.t("common.all")}
                active={!selectedCategory}
                variant="sand"
                onPress={() => setSelectedCategory(undefined)}
              />
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat.key}
                  label={getCategoryLabel(cat.key)}
                  active={selectedCategory === cat.key}
                  variant="sand"
                  onPress={() => setSelectedCategory(selectedCategory === cat.key ? undefined : cat.key)}
                  icon={<CategoryIcon category={cat.key} size={16} color={selectedCategory === cat.key ? Colors.ink : Colors.inkSoft} />}
                />
              ))}
            </ScrollView>

            {/* Sign-in nudge (guest only) */}
            {!isLoggedIn && (
              <GlassCard style={styles.nudge}>
                <View style={styles.nudgeRow}>
                  <LockIcon color={Colors.sage} size={20} />
                  <Text style={styles.nudgeText}>{i18n.t("home.signInNudge")}</Text>
                </View>
              </GlassCard>
            )}

            {/* Results header */}
            <Text style={styles.sectionTitle}>
              {i18n.t("home.topRated")}
              {workers.total !== undefined &&
                ` · ${i18n.t("home.results", { count: workers.total })}`}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <ListStatus
            isLoading={workers.isLoading}
            error={workers.error}
            onRetry={workers.refetch}
            emptyText={i18n.t("home.noWorkers")}
          />
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <LoadMoreStatus
              isLoading={workers.isLoadingMore}
              error={workers.loadMoreError}
              onRetry={workers.retryLoadMore}
            />
          </View>
        }
      />
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 12,
  },
  headerSection: {
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 8,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  greetingText: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: Colors.inkSoft,
  },
  subtitle: {
    fontSize: 20,
    fontFamily: Fonts.display,
    color: Colors.ink,
  },
  guestLabel: {
    fontSize: 12,
    fontFamily: Fonts.bodyMedium,
    color: Colors.inkMute,
  },
  brandTitle: {
    fontSize: 22,
    fontFamily: Fonts.display,
    color: Colors.ink,
  },
  chipScroll: {
    marginHorizontal: -20,
  },
  chipRow: {
    gap: 8,
    paddingHorizontal: 20,
  },
  nudge: {
    marginTop: 4,
  },
  nudgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nudgeText: {
    flex: 1,
    fontSize: 13,
    fontFamily: Fonts.bodyMedium,
    color: Colors.ink2,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
    marginTop: 4,
  },
  // Leaves room for the floating tab bar.
  footer: {
    paddingBottom: 100,
  },
  cardWrapper: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  dashboardContainer: {
    gap: 12,
    marginTop: 8,
  },
  dashboardTitle: {
    fontSize: 18,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
  },
  dashboardCards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  completeProfile: {
    borderColor: Colors.sage,
    gap: 4,
  },
  completeTitle: {
    fontSize: 15,
    fontFamily: Fonts.bodySemibold,
    color: Colors.sageDeep,
  },
  completeHint: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.ink2,
    lineHeight: 19,
  },
});
