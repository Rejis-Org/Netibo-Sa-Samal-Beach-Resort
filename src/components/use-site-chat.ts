import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { claimChatTab, releaseChatTab, tabOwnsChat } from "@/lib/chat-tab";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database.types";

type ChatMessage = Database["public"]["Tables"]["messages"]["Row"];
type Conversation = Database["public"]["Tables"]["conversations"]["Row"];

export function useSiteChat() {
  const t = useTranslations("chat");
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [guestName, setGuestName] = useState("");
  const [contact, setContact] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [attempted, setAttempted] = useState(false);
  const transcript = useRef<HTMLDivElement>(null);
  // True while this hook signs the guest out itself, so the sign-out listener below ignores its own event.
  const signingOut = useRef(false);

  // Clears everything shown on screen, including the name and phone the previous guest typed.
  const resetChat = useCallback(() => {
    setConversation(null);
    setMessages([]);
    setGuestName("");
    setContact("");
    setDraft("");
    setError("");
    setAttempted(false);
  }, []);

  const signOutGuest = useCallback(async () => {
    if (!supabase) return;
    signingOut.current = true;
    await supabase.auth.signOut({ scope: "local" });
    signingOut.current = false;
  }, [supabase]);

  const startConversation = useCallback(async () => {
    if (!supabase) {
      setError(t("unavailable"));
      return;
    }
    setLoading(true);
    setError("");
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      setError(t("connectionError"));
      setLoading(false);
      return;
    }
    let session = sessionData.session;
    if (session && !session.user.is_anonymous) {
      // Staff are signed in here. Their account must never become a guest chat, and signing in as a guest would sign them out.
      setError(t("staffSession"));
      setLoading(false);
      return;
    }
    if (session && !tabOwnsChat()) {
      // This guest session was left by an earlier visit in this browser, so it is not this visitor's chat. Start fresh.
      await signOutGuest();
      session = null;
    }
    if (!session) {
      const { error: signInError } = await supabase.auth.signInAnonymously();
      if (signInError) {
        setError(t("connectionError"));
        setLoading(false);
        return;
      }
    }
    const { data, error: conversationError } = await supabase.rpc("get_or_create_guest_conversation", {
      p_guest_name: null,
      p_contact: null,
    });
    const currentConversation = data?.[0];
    if (conversationError || !currentConversation) {
      setError(t("connectionError"));
      setLoading(false);
      return;
    }
    claimChatTab(currentConversation.id);
    setConversation(currentConversation);
    setGuestName(currentConversation.guest_name ?? "");
    setContact(currentConversation.contact ?? "");
    const { data: initialMessages, error: messagesError } = await supabase.from("messages")
      .select("*").eq("conversation_id", currentConversation.id).order("created_at");
    if (messagesError) {
      setError(t("connectionError"));
    } else {
      setMessages(initialMessages ?? []);
      const { error: readError } = await supabase.rpc("mark_messages_read", { p_conversation_id: currentConversation.id });
      if (readError) setError(t("connectionError"));
    }
    setLoading(false);
  }, [signOutGuest, supabase, t]);

  useEffect(() => {
    if (!open || conversation || loading || attempted) return;
    const timer = window.setTimeout(() => {
      setAttempted(true);
      void startConversation();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [attempted, conversation, loading, open, startConversation]);

  // Another tab ended the guest session, so this tab must not keep showing that conversation.
  useEffect(() => {
    if (!supabase) return;
    let restartTimer: number | undefined;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_OUT" || signingOut.current) return;
      resetChat();
      // Wait before restarting so the tab that ended the session can finish signing its new guest in; then this tab joins it.
      setAttempted(true);
      window.clearTimeout(restartTimer);
      restartTimer = window.setTimeout(() => setAttempted(false), 2500);
    });
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(restartTimer);
    };
  }, [resetChat, supabase]);

  useEffect(() => {
    if (!supabase || !conversation) return;
    const channel = supabase.channel(`guest-chat-${conversation.id}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversation.id}`,
      }, (payload) => {
        if (payload.eventType === "INSERT") {
          const incoming = payload.new as ChatMessage;
          setMessages((current) => current.some((message) => message.id === incoming.id) ? current : [...current, incoming]);
          if (open && incoming.sender === "owner") {
            void supabase.rpc("mark_messages_read", { p_conversation_id: conversation.id })
              .then(({ error: readError }) => {
                if (readError) setError(t("connectionError"));
              });
          }
        } else if (payload.eventType === "UPDATE") {
          const updated = payload.new as ChatMessage;
          setMessages((current) => current.map((message) => message.id === updated.id ? updated : message));
        }
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setError(t("realtimeError"));
      });
    return () => { void supabase.removeChannel(channel); };
  }, [conversation, open, supabase, t]);

  useEffect(() => {
    if (!open || !conversation || !supabase) return;
    void supabase.rpc("mark_messages_read", { p_conversation_id: conversation.id })
      .then(({ error: readError }) => {
        if (readError) setError(t("connectionError"));
      });
  }, [conversation, open, supabase, t]);

  useEffect(() => {
    if (!transcript.current) return;
    transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, open]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || body.length > 3000 || !conversation || !supabase || sending) return;
    setSending(true);
    setError("");
    const { error: profileError } = await supabase.rpc("get_or_create_guest_conversation", {
      p_guest_name: guestName.trim() || null,
      p_contact: contact.trim() || null,
    });
    if (profileError) {
      setError(t("sendError"));
      setSending(false);
      return;
    }
    const { data, error: sendError } = await supabase.from("messages").insert({
      conversation_id: conversation.id,
      sender: "guest",
      message_type: "text",
      body,
    }).select("*").single();
    if (sendError || !data) {
      setError(t("sendError"));
    } else {
      setMessages((current) => current.some((message) => message.id === data.id) ? current : [...current, data]);
      setDraft("");
    }
    setSending(false);
  }

  // The guest leaves this conversation for good on this screen. The resort keeps it, and a new chat starts on the next open.
  async function endChat() {
    if (!supabase) return;
    releaseChatTab();
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.is_anonymous) await signOutGuest();
    resetChat();
  }

  function retry() {
    setConversation(null);
    setMessages([]);
    setError("");
    setAttempted(false);
  }

  return {
    open, setOpen, conversation, messages, loading, sending, error, transcript,
    guestName, setGuestName, contact, setContact, draft, setDraft, sendMessage, retry, endChat,
  };
}
