import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { GlassCard } from "@/components/ui/GlassCard";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { PillButton } from "@/components/ui/PillButton";
import { ChevronLeftIcon } from "@/components/ui/SvgIcons";
import { CATEGORIES } from "@/constants/categories";
import { CITIES } from "@/constants/cities";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useMyWorkerProfile, useUpdateMyWorkerProfile } from "@/hooks/useWorkers";
import { getErrorMessage } from "@/lib/api/errors";
import i18n from "@/lib/i18n";
import { getCategoryLabel } from "@/lib/utils";
import type { Worker } from "@/types/api";

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function ProfileForm({ profile }: { profile: Worker }) {
  const updateMutation = useUpdateMyWorkerProfile();
  const [businessName, setBusinessName] = useState(profile.businessName ?? "");
  const [bio, setBio] = useState(profile.bio);
  const [categories, setCategories] = useState(profile.categories);
  const [cities, setCities] = useState(profile.cities);

  // Keep a saved city that is no longer in the list, so it can be removed.
  const cityOptions = [...new Set<string>([...CITIES, ...profile.cities])];

  const handleSave = () => {
    updateMutation.mutate(
      { businessName: businessName.trim(), bio: bio.trim(), categories, cities },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <GlassCard>
      <View style={styles.form}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{i18n.t("worker.trades")}</Text>
          <View style={styles.chipGroup}>
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.key}
                label={getCategoryLabel(cat.key)}
                active={categories.includes(cat.key)}
                onPress={() => setCategories((current) => toggle(current, cat.key))}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{i18n.t("worker.servesCities")}</Text>
          <View style={styles.chipGroup}>
            {cityOptions.map((city) => (
              <Chip
                key={city}
                label={city}
                active={cities.includes(city)}
                onPress={() => setCities((current) => toggle(current, city))}
                variant="sand"
              />
            ))}
          </View>
        </View>

        <Field
          label={i18n.t("profile.businessName")}
          value={businessName}
          onChangeText={setBusinessName}
        />
        <Field
          label={i18n.t("profile.bio")}
          placeholder={i18n.t("profile.bioPlaceholder")}
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={5}
          style={styles.bio}
        />

        <PillButton
          title={i18n.t("common.save")}
          onPress={handleSave}
          loading={updateMutation.isPending}
          disabled={categories.length === 0 || cities.length === 0}
        />
        {updateMutation.isError && (
          <Text style={styles.errorText}>{getErrorMessage(updateMutation.error)}</Text>
        )}
      </View>
    </GlassCard>
  );
}

export default function EditWorkerProfileScreen() {
  const { data: profile, isLoading, error, refetch } = useMyWorkerProfile();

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
            <Text style={styles.headerTitle}>{i18n.t("profile.editProfile")}</Text>
            <View style={{ width: 44 }} />
          </View>

          {profile ? (
            <ProfileForm profile={profile} />
          ) : (
            <ListStatus isLoading={isLoading} error={error} onRetry={refetch} />
          )}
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
    paddingBottom: 40,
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
  form: { gap: 18 },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 13,
    fontFamily: Fonts.bodyMedium,
    color: Colors.ink2,
    marginLeft: 4,
  },
  chipGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  bio: { minHeight: 100, textAlignVertical: "top" },
  errorText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: Colors.error,
    textAlign: "center",
  },
});
