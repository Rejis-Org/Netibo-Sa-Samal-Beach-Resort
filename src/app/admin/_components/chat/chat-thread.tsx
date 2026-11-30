import type { FormEvent, RefObject } from "react";
import type { Database } from "@/lib/supabase/database.types";
import { CalendarIcon, ChatIcon, CheckCheckIcon, CheckIcon, SendIcon, UserIcon } from "@/components/icons";
import { AdminBookingDetails, isRecord } from "./chat-booking-details";
import { LoadingDots } from "./loading-dots";

type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
type ChatMessage = Database["public"]["Tables"]["messages"]["Row"];

type ChatThreadProps = {
  selected: Conversation | null;
  messages: ChatMessage[];
  messagesLoading: boolean;
  draft: string;
  setDraft: (value: string) => void;
  sending: boolean;
  transcript: RefObject<HTMLDivElement | null>;
  sendReply: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function ChatThread({
  selected,
  messages,
  messagesLoading,
  draft,
  setDraft,
  sending,
  transcript,
  sendReply,
}: ChatThreadProps) {
  return (
    <section className="admin-chat-thread" aria-label="Selected conversation">
      {!selected && (
        <div className="admin-empty-state admin-chat-empty">
          <span className="admin-chat-empty-icon" aria-hidden="true">
            <ChatIcon size={30} strokeWidth={1.8} />
          </span>
          <p>Select a conversation to view messages and reply.</p>
        </div>
      )}
      {selected && (
        <>
          <header className="admin-chat-thread-header">
            <span className="admin-chat-avatar admin-chat-avatar-large" aria-hidden="true">
              <UserIcon size={26} strokeWidth={2} />
            </span>
            <div>
              <h3>{selected.guest_name || "Website visitor"}</h3>
              <p>
                <span>{selected.contact || "No contact shared"}</span>
                {selected.booking_id ? (
                  <span className="admin-chat-pill">
                    <CalendarIcon size={13} strokeWidth={2.2} />
                    Booking attached
                  </span>
                ) : null}
              </p>
            </div>
          </header>
          <div className="admin-chat-messages" ref={transcript} aria-live="polite">
            {messagesLoading && (
              <div className="admin-chat-loading">
                <LoadingDots label="Loading messages" />
                <span>Loading messages</span>
              </div>
            )}
            {messages.map((message) => {
              const details = isRecord(message.booking_details) ? message.booking_details : null;
              return (
                <article
                  className={`admin-chat-message${message.sender === "owner" ? " admin-chat-message-own" : ""}${message.message_type === "booking" ? " admin-chat-message-booking" : ""}`}
                  key={message.id}
                >
                  {message.message_type === "booking" && details ? (
                    <AdminBookingDetails details={details} />
                  ) : (
                    <p>{message.body}</p>
                  )}
                  <span>
                    {new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit" }).format(
                      new Date(message.created_at),
                    )}
                    {message.sender === "owner" && (
                      <b className={message.read_at ? "admin-chat-receipt admin-chat-receipt-seen" : "admin-chat-receipt"}>
                        {message.read_at ? <CheckCheckIcon size={15} strokeWidth={2.4} /> : <CheckIcon size={15} strokeWidth={2.4} />}
                        {message.read_at ? "Seen" : "Sent"}
                      </b>
                    )}
                  </span>
                </article>
              );
            })}
          </div>
          <form className="admin-chat-compose" onSubmit={sendReply}>
            <textarea
              rows={2}
              maxLength={3000}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a reply…"
            />
            <button type="submit" className="button button-blue" disabled={!draft.trim() || sending}>
              {sending ? (
                <>
                  <LoadingDots label="Sending" />
                  Sending
                </>
              ) : (
                <>
                  <SendIcon size={17} strokeWidth={2.2} />
                  Send
                </>
              )}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
