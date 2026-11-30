"use client";

import { ToastStack, type ToastItem } from "@/components/toast-stack";
import { ChatThread } from "./chat-thread";
import { ConversationList } from "./conversation-list";
import { READ_RECEIPT_WARNING, REALTIME_WARNING, useAdminChat } from "./use-admin-chat";

export function AdminChatInbox() {
  const {
    conversations,
    unreadCounts,
    selectedId,
    selected,
    messages,
    messagesLoading,
    draft,
    setDraft,
    loading,
    error,
    sending,
    transcript,
    sendReply,
    selectConversation,
    dismissError,
  } = useAdminChat();

  const toasts: ToastItem[] = error
    ? [
        {
          id: "chat-error",
          tone: error === READ_RECEIPT_WARNING || error === REALTIME_WARNING ? "warning" : "error",
          message: error,
        },
      ]
    : [];

  return (
    <div className="admin-chat-inbox">
      <ToastStack items={toasts} onDismiss={dismissError} />
      <div className="admin-chat-layout">
        <ConversationList
          conversations={conversations}
          unreadCounts={unreadCounts}
          selectedId={selectedId}
          loading={loading}
          onSelect={selectConversation}
        />
        <ChatThread
          selected={selected}
          messages={messages}
          messagesLoading={messagesLoading}
          draft={draft}
          setDraft={setDraft}
          sending={sending}
          transcript={transcript}
          sendReply={sendReply}
        />
      </div>
    </div>
  );
}
