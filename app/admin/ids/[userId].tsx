import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { AppBackground } from "@/components/ui/AppBackground";
import { Chip } from "@/components/ui/Chip";
import { GlassCard } from "@/components/ui/GlassCard";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { PillButton } from "@/components/ui/PillButton";
import { ChevronLeftIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { ID_REFUSAL_REASONS } from "@/constants/idRefusalReasons";
import { Fonts } from "@/constants/typography";
import {
  isOutdated,
  useNationalIdLink,
  useRefuseNationalId,
  useVerifyNationalId,
  useWaitingWorkers,
} from "@/hooks/useAdmin";
import { getNationalIdLink } from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/api/errors";
import i18n from "@/lib/i18n";
import { getFullName } from "@/lib/utils";
import type { IdRefusalReason, NationalIdLink, User } from "@/types/api";

/** Width by height of an ID card, until the photo tells its own. */
const CARD_RATIO = 1.6;

interface IdFileProps {
  userId: string;
  link: NationalIdLink;
  /** The admin has this file in front of them. */
  onSeen: (fileId: string) => void;
}

function IdFile({ userId, link, onSeen }: IdFileProps) {
  const [ratio, setRatio] = useState(CARD_RATIO);
  const [cannotShow, setCannotShow] = useState(false);
  const [openError, setOpenError] = useState<unknown>(null);

  const handleOpen = async () => {
    setOpenError(null);
    try {
      // The link of the photo above may be too old by now.
      const fresh = await getNationalIdLink(userId);
      await openBrowserAsync(fresh.url);
      onSeen(fresh.fileId);
    } catch (e) {
      setOpenError(e);
    }
  };

  return (
    <>
      {cannotShow ? (
        // For example a PDF.
        <Text style={styles.text}>{i18n.t("admin.cannotShow")}</Text>
      ) : (
        <Image
          source={{ uri: link.url }}
          style={[styles.photo, { aspectRatio: ratio }]}
          contentFit="contain"
          // An ID must not stay on the phone, and the default is to save it there.
          cachePolicy="none"
          accessibilityLabel={i18n.t("admin.idPhoto")}
          onLoad={({ source }) => {
            if (source.width && source.height) setRatio(source.width / source.height);
            onSeen(link.fileId);
          }}
          onError={() => setCannotShow(true)}
        />
      )}
      <PillButton
        title={i18n.t("admin.openFile")}
        onPress={handleOpen}
        variant="outline"
        size="md"
      />
      {!!openError && <Text style={styles.errorText}>{getErrorMessage(openError)}</Text>}
    </>
  );
}

function IdPhoto({ userId, onSeen }: { userId: string; onSeen: (fileId: string) => void }) {
  const link = useNationalIdLink(userId);
  if (!link.data) {
    return <ListStatus isLoading={link.isLoading} error={link.error} onRetry={link.refetch} />;
  }
  // Another file starts from scratch.
  return <IdFile key={link.data.fileId} userId={userId} link={link.data} onSeen={onSeen} />;
}

function IdCheck({ worker }: { worker: User }) {
  const verifyMutation = useVerifyNationalId();
  const refuseMutation = useRefuseNationalId();
  /** The file that the admin has seen: a decision only counts for that one. */
  const [seenFileId, setSeenFileId] = useState<string | null>(null);
  const [step, setStep] = useState<"look" | "verify" | "refuse">("look");
  const [reason, setReason] = useState<IdRefusalReason | null>(null);
  const isPending = verifyMutation.isPending || refuseMutation.isPending;
  const error = verifyMutation.error ?? refuseMutation.error;

  const backToLook = () => {
    setStep("look");
    setReason(null);
  };
  const decided = { onSuccess: () => router.dismissTo("/admin/ids") };
  // The file changed in the meantime: look at the new one first.
  const outdated = {
    onError: (e: unknown) => {
      if (isOutdated(e)) setSeenFileId(null);
    },
  };

  const handleVerify = () => {
    if (!seenFileId) return;
    verifyMutation.mutate({ userId: worker.id, fileId: seenFileId }, { ...decided, ...outdated });
  };
  const handleRefuse = () => {
    if (!seenFileId || !reason) return;
    refuseMutation.mutate(
      { userId: worker.id, fileId: seenFileId, reason },
      { ...decided, ...outdated }
    );
  };
  const startStep = (next: "verify" | "refuse") => {
    verifyMutation.reset();
    refuseMutation.reset();
    setStep(next);
  };

  return (
    <>
      <GlassCard>
        <Text style={styles.name}>{getFullName(worker)}</Text>
        <Text style={styles.contact}>{worker.email}</Text>
        {worker.phone && <Text style={styles.contact}>{worker.phone}</Text>}
      </GlassCard>

      <GlassCard>
        <View style={styles.section}>
          <IdPhoto userId={worker.id} onSeen={setSeenFileId} />
        </View>
      </GlassCard>

      {step === "look" ? (
        <View style={styles.section}>
          <PillButton
            title={i18n.t("admin.verify")}
            onPress={() => startStep("verify")}
            disabled={!seenFileId}
          />
          <PillButton
            title={i18n.t("admin.refuse")}
            onPress={() => startStep("refuse")}
            variant="outline"
            disabled={!seenFileId}
          />
          {!!error && <Text style={styles.errorText}>{getErrorMessage(error)}</Text>}
        </View>
      ) : (
        <GlassCard>
          <View style={styles.section}>
            {step === "verify" ? (
              <>
                <Text style={styles.text}>
                  {i18n.t("admin.verifyQuestion", { name: getFullName(worker) })}
                </Text>
                <PillButton
                  title={i18n.t("admin.verifyYes")}
                  onPress={handleVerify}
                  loading={verifyMutation.isPending}
                  disabled={!seenFileId}
                />
              </>
            ) : (
              <>
                <Text style={styles.text}>{i18n.t("admin.refuseQuestion")}</Text>
                <View style={styles.reasons}>
                  {ID_REFUSAL_REASONS.map((r) => (
                    <Chip
                      key={r}
                      label={i18n.t(`admin.reasons.${r}`)}
                      active={reason === r}
                      onPress={() => setReason(r)}
                    />
                  ))}
                </View>
                <PillButton
                  title={i18n.t("admin.refuseYes")}
                  onPress={handleRefuse}
                  loading={refuseMutation.isPending}
                  disabled={!reason || !seenFileId}
                />
              </>
            )}
            <PillButton
              title={i18n.t("common.cancel")}
              variant="ghost"
              size="md"
              onPress={backToLook}
              disabled={isPending}
            />
            {!!error && <Text style={styles.errorText}>{getErrorMessage(error)}</Text>}
          </View>
        </GlassCard>
      )}
    </>
  );
}

export default function CheckIdScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { data: workers, isLoading, error, refetch } = useWaitingWorkers();
  const worker = workers?.find((w) => w.id === userId);

  return (
    <AppBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("admin.checkId")}</Text>
          <View style={{ width: 44 }} />
        </View>

        {worker ? (
          <IdCheck worker={worker} />
        ) : (
          <ListStatus
            isLoading={isLoading}
            error={error}
            onRetry={refetch}
            emptyText={i18n.t("admin.nothingToCheck")}
          />
        )}
      </ScrollView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 20, fontFamily: Fonts.display, color: Colors.ink },
  name: { fontSize: 18, fontFamily: Fonts.bodySemibold, color: Colors.ink, marginBottom: 4 },
  contact: { fontSize: 14, lineHeight: 20, fontFamily: Fonts.body, color: Colors.inkSoft },
  section: { gap: 12 },
  reasons: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  photo: { width: "100%", borderRadius: 12, backgroundColor: Colors.creamSoft },
  text: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: Fonts.body,
    color: Colors.ink2,
    textAlign: "center",
  },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
  },
});
