import React from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { AppBackground } from "@/components/ui/AppBackground";
import { ListStatus } from "@/components/ui/ListStatus";
import { WorkerCard } from "@/components/ui/WorkerCard";
import { BookmarkIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useSavedStore } from "@/store/savedStore";
import { useLanguageStore } from "@/store/languageStore";
import { useSavedWorkers } from "@/hooks/useWorkers";
import i18n from "@/lib/i18n";

export default function SavedScreen() {
  const savedIds = useSavedStore((s) => s.savedWorkerIds);
  const { data: workers, isLoading, error, refetch } = useSavedWorkers(savedIds);
  // Re-render the labels when the language changes.
  useLanguageStore((s) => s.locale);

  // Hides a worker right away when they are removed, before the list reloads.
  const savedWorkers = (workers || []).filter((w) => savedIds.includes(w.id));

  return (
    <AppBackground>
      <View style={styles.container}>
        <Text style={styles.title}>{i18n.t("saved.title")}</Text>

        <FlatList
          data={savedWorkers}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <WorkerCard worker={item} />
            </View>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <ListStatus
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              emptyText={i18n.t("saved.noSaved")}
              icon={<BookmarkIcon size={48} color={Colors.sageSoft} />}
            />
          }
          ListFooterComponent={<View style={{ height: 100 }} />}
        />
      </View>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
  },
  title: {
    fontSize: 28,
    fontFamily: Fonts.display,
    color: Colors.ink,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  list: {
    paddingTop: 4,
  },
  card: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
});
