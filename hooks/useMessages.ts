import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as messagesApi from "@/lib/api/messages";

export function useConversations(enabled: boolean) {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: messagesApi.getConversations,
    enabled,
  });
}

export function useMessages(userId: string) {
  return useQuery({
    queryKey: ["messages", userId],
    queryFn: () => messagesApi.getMessages(userId),
    enabled: !!userId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { receiverId: string; content: string }) =>
      messagesApi.sendMessage(data.receiverId, data.content),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["messages", variables.receiverId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: messagesApi.markAsRead,
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["messages", userId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}
