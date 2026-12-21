import React from "react";
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { Avatar } from "@/components/ui/Avatar";
import { PillButton } from "@/components/ui/PillButton";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { ChevronLeftIcon, CheckIcon, XIcon } from "@/components/ui/SvgIcons";
import { getErrorMessage } from "@/lib/api/errors";
import { formatPrice, getCategoryLabel, getStatusLabel } from "@/lib/utils";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useJob, useJobProposals, useUpdateProposalStatus } from "@/hooks/useJobs";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import i18n from "@/lib/i18n";

export default function ProposalsScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const { data: job } = useJob(jobId);
  const { data: proposals, isLoading, error, refetch, isRefetching } = useJobProposals(jobId);
  const updateMutation = useUpdateProposalStatus(jobId);
  useRefreshOnFocus(refetch);

  return (
    <AppBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("jobs.proposals")}</Text>
          <View style={{ width: 44 }} />
        </View>

        {job && (
          <View style={styles.jobInfo}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <View style={styles.jobMeta}>
              <Chip label={getCategoryLabel(job.category)} active variant="sage" />
              <Chip label={getStatusLabel(job.status)} active variant={job.status === "OPEN" ? "sage" : "sand"} />
            </View>
          </View>
        )}

        {updateMutation.isError && (
          <Text style={styles.errorText}>{getErrorMessage(updateMutation.error)}</Text>
        )}

        <FlatList
          data={proposals || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <GlassCard>
                <TouchableOpacity
                  style={styles.proposalHeader}
                  activeOpacity={0.7}
                  disabled={!item.worker}
                  onPress={() => router.push(`/worker/${item.worker?.id}`)}
                >
                  <Avatar name={item.worker?.name ?? "?"} size={40} />
                  <View style={styles.proposalInfo}>
                    <Text style={styles.proposalName}>{item.worker?.name}</Text>
                    <Text style={styles.proposalRating}>
                      {item.worker && item.worker.reviewCount > 0
                        ? `★ ${item.worker.rating.toFixed(1)} (${item.worker.reviewCount})`
                        : i18n.t("worker.noReviews")}
                    </Text>
                    <Text style={styles.proposalPrice}>{formatPrice(item.priceEstimate)}</Text>
                  </View>
                  <Chip
                    label={getStatusLabel(item.status)}
                    active
                    variant={item.status === "ACCEPTED" ? "sage" : "sand"}
                  />
                </TouchableOpacity>
                <Text style={styles.proposalMessage}>{item.message}</Text>
                {item.status === "PENDING" && job?.status === "OPEN" && (
                  <View style={styles.actions}>
                    <PillButton
                      title={i18n.t("jobs.reject")}
                      variant="ghost"
                      size="sm"
                      onPress={() => updateMutation.mutate({ proposalId: item.id, status: "REJECTED" })}
                      disabled={updateMutation.isPending}
                      icon={<XIcon size={14} color={Colors.error} />}
                    />
                    <PillButton
                      title={i18n.t("jobs.accept")}
                      size="sm"
                      onPress={() => updateMutation.mutate({ proposalId: item.id, status: "ACCEPTED" })}
                      disabled={updateMutation.isPending}
                      icon={<CheckIcon size={14} color={Colors.white} />}
                    />
                  </View>
                )}
                {item.status === "ACCEPTED" && item.worker && (
                  <View style={styles.actions}>
                    <PillButton
                      title={i18n.t("review.title")}
                      variant="outline"
                      size="sm"
                      onPress={() =>
                        router.push({
                          pathname: "/review/create",
                          params: { workerId: item.worker!.id, jobId },
                        })
                      }
                    />
                    <PillButton
                      title={i18n.t("inbox.sendMessage")}
                      size="sm"
                      onPress={() =>
                        router.push({
                          pathname: "/messages/[userId]",
                          params: { userId: item.worker!.userId, name: item.worker!.name },
                        })
                      }
                    />
                  </View>
                )}
              </GlassCard>
            </View>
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
              emptyText={i18n.t("jobs.noProposals")}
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
  jobInfo: { paddingHorizontal: 20, marginBottom: 16, gap: 8 },
  jobTitle: { fontSize: 18, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  jobMeta: { flexDirection: "row", gap: 8 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  cardWrapper: { marginBottom: 12 },
  proposalHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  proposalInfo: { flex: 1 },
  proposalName: { fontSize: 15, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  proposalRating: { fontSize: 12, fontFamily: Fonts.body, color: Colors.inkMute },
  proposalPrice: { fontSize: 14, fontFamily: Fonts.bodyMedium, color: Colors.sage },
  proposalMessage: { fontSize: 13, fontFamily: Fonts.body, color: Colors.ink2, lineHeight: 20, marginBottom: 12 },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 10 },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
});
