import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { ListStatus } from "@/components/ui/ListStatus";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronLeftIcon, MapPinIcon, CalendarIcon } from "@/components/ui/SvgIcons";
import { getErrorMessage, getErrorStatus } from "@/lib/api/errors";
import { formatPrice, getCategoryLabel, getFullName, getStatusLabel, parsePrice } from "@/lib/utils";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useAuthStore } from "@/store/authStore";
import { useJob, useSubmitProposal } from "@/hooks/useJobs";
import i18n from "@/lib/i18n";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const { data: job, isLoading, error, refetch } = useJob(id);
  const submitMutation = useSubmitProposal();

  const [showProposalForm, setShowProposalForm] = useState(false);
  const [message, setMessage] = useState("");
  const [priceEstimate, setPriceEstimate] = useState("");

  const isWorker = user?.role === "WORKER";

  if (!job) {
    return (
      <AppBackground>
        <View style={styles.content}>
          <View style={styles.header}>
            <IconButton onPress={() => router.back()}>
              <ChevronLeftIcon />
            </IconButton>
          </View>
          {/* Deleted, or an admin deactivated the client: trying again does not help. */}
          {getErrorStatus(error) === 404 ? (
            <ListStatus isLoading={false} emptyText={i18n.t("jobs.unavailable")} />
          ) : (
            <ListStatus isLoading={isLoading} error={error} onRetry={refetch} />
          )}
        </View>
      </AppBackground>
    );
  }

  const { client } = job;
  // For a worker the API only returns the proposal they sent themselves.
  const ownProposal = isWorker ? job.proposals?.[0] : undefined;
  const price = parsePrice(priceEstimate);
  const isMessageShort = message.trim().length < 5;
  const canSubmit = !isMessageShort && price !== null && price > 0;

  const handleSubmitProposal = () => {
    if (!canSubmit || price === null) return;
    submitMutation.mutate(
      { jobId: id, message: message.trim(), priceEstimate: price },
      {
        onSuccess: () => {
          setShowProposalForm(false);
          setMessage("");
          setPriceEstimate("");
        },
      }
    );
  };

  return (
    <AppBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("worker.details")}</Text>
          <View style={{ width: 44 }} />
        </View>

        <GlassCard>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <View style={styles.metaRow}>
            <Chip label={getCategoryLabel(job.category)} active variant="sage" />
            <View style={styles.metaItem}>
              <MapPinIcon size={14} />
              <Text style={styles.metaText}>{job.city}</Text>
            </View>
            <View style={styles.metaItem}>
              <CalendarIcon size={14} />
              <Text style={styles.metaText}>
                {i18n.t("jobs.expiresAt")} {new Date(job.expiresAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.statusRow}>
            <Chip
              label={getStatusLabel(job.status)}
              active
              variant={job.status === "OPEN" ? "sage" : "sand"}
            />
          </View>
        </GlassCard>

        <GlassCard>
          <Text style={styles.sectionTitle}>{i18n.t("jobs.description")}</Text>
          <Text style={styles.description}>{job.description}</Text>
        </GlassCard>

        {client && (
          <GlassCard>
            <Text style={styles.sectionTitle}>{i18n.t("jobs.postedBy")}</Text>
            <Text style={styles.clientName}>{getFullName(client)}</Text>
          </GlassCard>
        )}

        {ownProposal && (
          <GlassCard>
            <View style={styles.proposalHeader}>
              <Text style={styles.proposalTitle}>{i18n.t("jobs.yourProposal")}</Text>
              <Chip
                label={getStatusLabel(ownProposal.status)}
                active
                variant={ownProposal.status === "ACCEPTED" ? "sage" : "sand"}
              />
            </View>
            <Text style={styles.proposalPrice}>{formatPrice(ownProposal.priceEstimate)}</Text>
            <Text style={styles.description}>{ownProposal.message}</Text>
          </GlassCard>
        )}

        {ownProposal?.status === "ACCEPTED" && client && (
          <PillButton
            title={i18n.t("inbox.sendMessage")}
            onPress={() =>
              router.push({
                pathname: "/messages/[userId]",
                params: { userId: client.id, name: getFullName(client) },
              })
            }
          />
        )}

        {isWorker && job.status === "OPEN" && !ownProposal && !showProposalForm && (
          <PillButton
            title={i18n.t("jobs.submitProposal")}
            onPress={() => setShowProposalForm(true)}
          />
        )}

        {showProposalForm && (
          <GlassCard>
            <Text style={styles.sectionTitle}>{i18n.t("jobs.submitProposal")}</Text>
            <View style={styles.form}>
              <Field
                placeholder={i18n.t("jobs.message")}
                value={message}
                onChangeText={setMessage}
                error={message && isMessageShort ? i18n.t("jobs.messageHint") : undefined}
                multiline
                numberOfLines={4}
                style={{ minHeight: 80, textAlignVertical: "top" }}
              />
              <Field
                placeholder={`${i18n.t("jobs.priceEstimate")} (L)`}
                value={priceEstimate}
                onChangeText={setPriceEstimate}
                error={priceEstimate.trim() && price === null ? i18n.t("jobs.priceHint") : undefined}
                keyboardType="numeric"
              />
              <View style={styles.formButtons}>
                <PillButton
                  title={i18n.t("common.cancel")}
                  variant="ghost"
                  size="md"
                  onPress={() => setShowProposalForm(false)}
                />
                <PillButton
                  title={i18n.t("jobs.submit")}
                  size="md"
                  onPress={handleSubmitProposal}
                  loading={submitMutation.isPending}
                  disabled={!canSubmit}
                />
              </View>
              {submitMutation.isError && (
                <Text style={styles.errorText}>
                  {/* The job closed, or its client was deactivated, while the page was open. */}
                  {getErrorStatus(submitMutation.error) === 404
                    ? i18n.t("jobs.unavailable")
                    : getErrorMessage(submitMutation.error)}
                </Text>
              )}
            </View>
          </GlassCard>
        )}

        {submitMutation.isSuccess && (
          <Text style={styles.successText}>{i18n.t("jobs.proposalSent")}</Text>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Fonts.display,
    color: Colors.ink,
  },
  // Keeps the status label as wide as its text instead of the whole card.
  statusRow: { flexDirection: "row" },
  proposalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  proposalTitle: { fontSize: 16, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  proposalPrice: {
    fontSize: 16,
    fontFamily: Fonts.bodySemibold,
    color: Colors.sage,
    marginBottom: 6,
  },
  jobTitle: {
    fontSize: 22,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.inkSoft,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: Colors.ink2,
    lineHeight: 22,
  },
  clientName: {
    fontSize: 15,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink,
  },
  form: { gap: 14 },
  formButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
  },
  successText: {
    fontSize: 14,
    fontFamily: Fonts.bodyMedium,
    color: Colors.success,
    textAlign: "center",
  },
});
