import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronLeftIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { CATEGORIES } from "@/constants/categories";
import { CITIES } from "@/constants/cities";
import { useCreateJob } from "@/hooks/useJobs";
import { getErrorMessage } from "@/lib/api/errors";
import { getCategoryLabel } from "@/lib/utils";
import i18n from "@/lib/i18n";

export default function CreateJobScreen() {
  const createMutation = useCreateJob();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");

  // Same minimums the API enforces.
  const isTitleShort = title.trim().length < 3;
  const isDescriptionShort = description.trim().length < 10;
  const canSubmit = !isTitleShort && !isDescriptionShort && !!category && !!city;

  const handleCreate = () => {
    if (!canSubmit) return;
    createMutation.mutate(
      { title: title.trim(), description: description.trim(), category, city },
      { onSuccess: () => router.dismissTo("/job/my-jobs") }
    );
  };

  return (
    <AppBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <IconButton onPress={() => router.back()}>
              <ChevronLeftIcon />
            </IconButton>
            <Text style={styles.headerTitle}>{i18n.t("jobs.postJob")}</Text>
            <View style={{ width: 44 }} />
          </View>

          <GlassCard>
            <View style={styles.form}>
              <Field
                label={i18n.t("jobs.title")}
                placeholder={i18n.t("jobs.title")}
                value={title}
                onChangeText={setTitle}
                error={title && isTitleShort ? i18n.t("jobs.titleHint") : undefined}
              />
              <Field
                label={i18n.t("jobs.description")}
                placeholder={i18n.t("jobs.description")}
                value={description}
                onChangeText={setDescription}
                error={description && isDescriptionShort ? i18n.t("jobs.descriptionHint") : undefined}
                multiline
                numberOfLines={5}
                style={{ minHeight: 100, textAlignVertical: "top" }}
              />

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>{i18n.t("jobs.category")}</Text>
                <View style={styles.chipGroup}>
                  {CATEGORIES.map((cat) => (
                    <Chip
                      key={cat.key}
                      label={getCategoryLabel(cat.key)}
                      active={category === cat.key}
                      onPress={() => setCategory(cat.key)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>{i18n.t("jobs.city")}</Text>
                <View style={styles.chipGroup}>
                  {CITIES.map((c) => (
                    <Chip
                      key={c}
                      label={c}
                      active={city === c}
                      onPress={() => setCity(c)}
                      variant="sand"
                    />
                  ))}
                </View>
              </View>

              <PillButton
                title={i18n.t("jobs.submit")}
                onPress={handleCreate}
                loading={createMutation.isPending}
                disabled={!canSubmit}
              />

              {createMutation.isError && (
                <Text style={styles.errorText}>{getErrorMessage(createMutation.error)}</Text>
              )}
            </View>
          </GlassCard>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  form: { gap: 16 },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 13,
    fontFamily: Fonts.bodyMedium,
    color: Colors.ink2,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
  },
  chipGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});
