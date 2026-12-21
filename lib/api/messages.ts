import { apiClient } from "./client";
import { mockConversations, mockMessages } from "./mock";
import type { Conversation, Message } from "@/types/api";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

export async function getConversations(): Promise<Conversation[]> {
  if (USE_MOCK) return mockConversations;
  const response = await apiClient.get<any[]>("/messages/conversations");
  return response.data.map((raw) => ({
    otherUser: raw.peer,
    lastMessage: raw.lastMessage.content,
    lastMessageAt: raw.lastMessage.createdAt,
    unreadCount: raw.unreadCount,
  }));
}

export async function getMessages(userId: string): Promise<Message[]> {
  if (USE_MOCK) {
    return mockMessages.filter(
      (m) => m.senderId === userId || m.receiverId === userId
    );
  }
  const response = await apiClient.get<Message[]>(`/messages/conversations/${userId}`);
  return response.data;
}

export async function sendMessage(receiverId: string, content: string): Promise<Message> {
  if (USE_MOCK) {
    const message: Message = {
      id: `m${Date.now()}`,
      senderId: "c1",
      receiverId,
      content,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    mockMessages.push(message);
    return message;
  }
  const response = await apiClient.post<Message>("/messages", { receiverId, content });
  return response.data;
}

/** Marks everything the other person sent in this conversation as read. */
export async function markAsRead(userId: string): Promise<void> {
  if (USE_MOCK) {
    mockMessages.forEach((m) => { if (m.senderId === userId) m.isRead = true; });
    return;
  }
  await apiClient.patch(`/messages/conversations/${userId}/read`);
}
