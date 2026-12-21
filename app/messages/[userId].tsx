import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBackground } from "@/components/ui/AppBackground";
import { Field } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { ListStatus } from "@/components/ui/ListStatus";
import { ChevronLeftIcon, SendIcon } from "@/components/ui/SvgIcons";
import { Colors } from "@/constants/colors";
import { Fonts } from "@/constants/typography";
import { useAuthStore } from "@/store/authStore";
import { useMarkAsRead, useMessages, useSendMessage } from "@/hooks/useMessages";
import { getErrorMessage, getErrorStatus } from "@/lib/api/errors";
import i18n from "@/lib/i18n";
import type { FlatList as FlatListType } from "react-native";

export default function ConversationScreen() {
  const { userId, name } = useLocalSearchParams<{ userId: string; name?: string }>();
  const currentUser = useAuthStore((s) => s.user);
  const insets = useSafeAreaInsets();
  const { data: messages, isLoading, error, refetch } = useMessages(userId);
  const sendMutation = useSendMessage();
  const { mutate: markAsRead } = useMarkAsRead();
  const [text, setText] = useState("");
  const flatListRef = useRef<FlatListType>(null);

  const hasUnread = !!messages?.some((m) => m.senderId === userId && !m.isRead);

  useEffect(() => {
    if (hasUnread) markAsRead(userId);
  }, [hasUnread, markAsRead, userId]);

  const handleSend = () => {
    const content = text.trim();
    if (!content) return;
    setText("");
    sendMutation.mutate(
      { receiverId: userId, content },
      // Give the text back so a failed message is not lost.
      { onError: () => setText((current) => current || content) }
    );
  };

  const sortedMessages = [...(messages || [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return (
    <AppBackground safeArea={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <IconButton onPress={() => router.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {name || i18n.t("inbox.title")}
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <FlatList
          ref={flatListRef}
          data={sortedMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isMine = item.senderId === currentUser?.id;
            return (
              <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
                <View
                  style={[
                    styles.bubbleContent,
                    isMine ? styles.bubbleContentMine : styles.bubbleContentTheirs,
                  ]}
                >
                  <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
                    {item.content}
                  </Text>
                  <Text style={[styles.bubbleTime, isMine && styles.bubbleTimeMine]}>
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </View>
            );
          }}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <ListStatus
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              emptyText={i18n.t("inbox.startConversation")}
            />
          }
        />

        <View style={styles.inputContainer}>
          {sendMutation.isError && (
            <Text style={styles.errorText}>
              {/* The app sends no job, so only the receiver can be missing, or deactivated. */}
              {getErrorStatus(sendMutation.error) === 404
                ? i18n.t("inbox.cannotReceive")
                : getErrorMessage(sendMutation.error)}
            </Text>
          )}
          <View style={styles.inputRow}>
            <View style={styles.inputField}>
              <Field
                placeholder={i18n.t("inbox.typeMessage")}
                value={text}
                onChangeText={setText}
                returnKeyType="send"
                onSubmitEditing={handleSend}
              />
            </View>
            <TouchableOpacity
              onPress={handleSend}
              style={styles.sendButton}
              activeOpacity={0.7}
            >
              <SendIcon size={22} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 20, fontFamily: Fonts.display, color: Colors.ink },
  messageList: { paddingHorizontal: 20, paddingBottom: 10 },
  bubble: { marginBottom: 8 },
  bubbleMine: { alignItems: "flex-end" },
  bubbleTheirs: { alignItems: "flex-start" },
  bubbleContent: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleContentMine: {
    backgroundColor: Colors.sage,
    borderBottomRightRadius: 4,
  },
  bubbleContentTheirs: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.sand,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 14, fontFamily: Fonts.body, color: Colors.ink2, lineHeight: 20 },
  bubbleTextMine: { color: Colors.white },
  bubbleTime: { fontSize: 10, fontFamily: Fonts.body, color: Colors.inkMute, marginTop: 4, alignSelf: "flex-end" },
  bubbleTimeMine: { color: Colors.sageSoft },
  inputContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: Colors.sand,
    backgroundColor: "rgba(244,236,219,0.5)",
  },
  errorText: { fontSize: 12, fontFamily: Fonts.body, color: Colors.error, marginBottom: 8 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  inputField: { flex: 1 },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(74,127,118,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
});
