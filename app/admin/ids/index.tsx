import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { router } from "expo-router";
import { AppBackground } from "@/components/ui/AppBackground";
import { Avatar } from "@/components/ui/Avatar";
import { GlassCard } from "@/components/ui/GlassCard";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { ChevronLeftIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useWaitingWorkers } from "@/hooks/useAdmin";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import i18n from "@/lib/i18n";
import { getFullName } from "@/lib/utils";

export default function WaitingIdsScreen() {
  const { data: workers, isLoading, error, refetch, isRefetching } = useWaitingWorkers();
  useRefreshOnFocus(refetch);

  return (
    <AppBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle}>{i18n.t("admin.checkIds")}</Text>
          <View style={{ width: 44 }} />
        </View>

        <FlatList
          data={workers || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.cardWrapper}
              activeOpacity={0.85}
              onPress={() => router.push(`/admin/ids/${item.id}`)}
            >
              <GlassCard>
                <View style={styles.row}>
                  <Avatar name={getFullName(item)} size={40} />
                  <View style={styles.info}>
                    <Text style={styles.name}>{getFullName(item)}</Text>
                    <Text style={styles.email}>{item.email}</Text>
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
              emptyText={i18n.t("admin.noIds")}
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
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  cardWrapper: { marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontFamily: Fonts.bodySemibold, color: Colors.ink },
  email: { fontSize: 13, fontFamily: Fonts.body, color: Colors.inkSoft },
});
