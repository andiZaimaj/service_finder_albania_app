import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { ChevronLeftIcon, CheckIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useCancelSubscription, useCheckout, useMySubscription } from "@/hooks/useSubscription";
import { getErrorMessage } from "@/lib/api/errors";
import i18n from "@/lib/i18n";
import type { SubscriptionTier } from "@/types/api";

const PLANS: { tier: SubscriptionTier; key: "basic" | "pro"; price: string }[] = [
  { tier: "BASIC", key: "basic", price: "1,500 L/mo" },
  { tier: "PRO", key: "pro", price: "3,000 L/mo" },
];

export default function SubscriptionScreen() {
  const { data: subscription, isLoading, isSuccess, error, refetch } = useMySubscription();
  const checkoutMutation = useCheckout();
  const cancelMutation = useCancelSubscription();

  const currentPlan = PLANS.find((plan) => plan.tier === subscription?.tier);
  const actionError = checkoutMutation.error ?? cancelMutation.error;
  const isPaused = !!subscription?.isPaused;

  let planHint = isPaused ? "subscription.pausedHint" : "subscription.switchHint";
  if (cancelMutation.isSuccess) {
    planHint = isPaused ? "subscription.pausedCancelled" : "subscription.cancelled";
  }

  const handleSubscribe = (tier: SubscriptionTier) => {
    checkoutMutation.mutate(tier, {
      onSuccess: async ({ url }) => {
        await WebBrowser.openBrowserAsync(url);
        refetch();
      },
    });
  };

  return (
    <AppBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("subscription.title")}</Text>
          <View style={{ width: 44 }} />
        </View>

        {!isSuccess ? (
          <ListStatus isLoading={isLoading} error={error} onRetry={refetch} />
        ) : (
          <>
            {/* Current plan */}
            <GlassCard>
              <Text style={styles.sectionLabel}>{i18n.t("subscription.currentPlan")}</Text>
              <View style={styles.currentRow}>
                <Chip
                  label={i18n.t(currentPlan ? `subscription.${currentPlan.key}` : "subscription.noPlan")}
                  active={!!currentPlan}
                  variant={currentPlan ? "sage" : "sand"}
                />
                {isPaused && <Chip label={i18n.t("subscription.paused")} active variant="sand" />}
                {!isPaused && subscription?.currentPeriodEnd && (
                  <Text style={styles.featureText}>
                    {i18n.t("subscription.paidUntil", {
                      date: new Date(subscription.currentPeriodEnd).toLocaleDateString(),
                    })}
                  </Text>
                )}
              </View>
              {currentPlan && (
                <>
                  <Text style={styles.hint}>{i18n.t(planHint)}</Text>
                  {!cancelMutation.isSuccess && (
                    <PillButton
                      title={i18n.t("subscription.cancel")}
                      variant="outline"
                      size="sm"
                      onPress={() => cancelMutation.mutate()}
                      loading={cancelMutation.isPending}
                    />
                  )}
                </>
              )}
            </GlassCard>

            {actionError && <Text style={styles.errorText}>{getErrorMessage(actionError)}</Text>}

            {PLANS.map((plan) => {
              const isPro = plan.tier === "PRO";
              const features = i18n.t(`subscription.features.${plan.key}`) as unknown as string[];
              return (
                <GlassCard key={plan.tier} style={isPro ? styles.proPlan : undefined}>
                  <View style={styles.planHeader}>
                    <View style={styles.proLabel}>
                      <Text style={styles.planName}>{i18n.t(`subscription.${plan.key}`)}</Text>
                      {isPro && <Chip label={i18n.t("subscription.popular")} active variant="sage" />}
                    </View>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                  </View>
                  <View style={styles.features}>
                    {features.map((feature) => (
                      <View key={feature} style={styles.featureRow}>
                        <CheckIcon size={16} color={Colors.sage} />
                        <Text style={styles.featureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                  {/* A second checkout would charge for both plans. */}
                  {!currentPlan && (
                    <PillButton
                      title={i18n.t("subscription.subscribe")}
                      variant={isPro ? "primary" : "outline"}
                      onPress={() => handleSubscribe(plan.tier)}
                      loading={checkoutMutation.isPending && checkoutMutation.variables === plan.tier}
                      disabled={checkoutMutation.isPending}
                    />
                  )}
                </GlassCard>
              );
            })}
          </>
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
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 20, fontFamily: Fonts.display, color: Colors.ink },
  sectionLabel: {
    fontSize: 14,
    fontFamily: Fonts.bodySemibold,
    color: Colors.ink2,
    marginBottom: 8,
  },
  currentRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  hint: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.inkSoft,
    marginVertical: 12,
  },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  planName: { fontSize: 22, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  planPrice: { fontSize: 18, fontFamily: Fonts.bodySemibold, color: Colors.sage },
  proLabel: { flexDirection: "row", alignItems: "center", gap: 10 },
  proPlan: {
    borderColor: Colors.sage,
    borderWidth: 2,
  },
  features: { gap: 10, marginBottom: 20 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureText: { fontSize: 14, fontFamily: Fonts.body, color: Colors.ink2 },
});
