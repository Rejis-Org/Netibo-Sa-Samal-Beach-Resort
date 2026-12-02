"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Json } from "@/lib/supabase/database.types";
import { useDraggable } from "./use-draggable";
import { useSiteChat } from "./use-site-chat";
import { ChatIcon, CloseIcon, SendIcon } from "./icons";

function isRecord(value: Json | null): value is { [key: string]: Json | undefined } {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function textValue(value: Json | undefined) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export function SiteChat() {
  const t = useTranslations("chat");
  const {
    open, setOpen, conversation, messages, loading, sending, error, transcript,
    guestName, setGuestName, contact, setContact, draft, setDraft, sendMessage, retry, endChat,
  } = useSiteChat();
  const { position, panelStyle, docked, dockSide, dockStyle, dragging, consumeSuppressedClick, pointerHandlers } = useDraggable();
  const [confirmReset, setConfirmReset] = useState(false);
  const showConfirm = open && Boolean(conversation) && confirmReset;
  const resetButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (showConfirm) cancelButton.current?.focus();
  }, [showConfirm]);

  function cancelReset() {
    setConfirmReset(false);
    window.setTimeout(() => resetButton.current?.focus(), 0);
  }

  function startNewChat() {
    setConfirmReset(false);
    void endChat();
  }

  // Keeps Tab inside the confirmation while it is open, and lets Escape close it.
  function confirmKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      cancelReset();
      return;
    }
    if (event.key !== "Tab") return;
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className={`site-chat${open ? " site-chat-open" : ""}`}>
      {open && <section className="site-chat-panel" style={panelStyle} aria-label={t("title")}>
        <header className="site-chat-header">
          <div><p className="eyebrow">{t("eyebrow")}</p><h2>{t("title")}</h2><div className="site-chat-meta"><span className="site-chat-status">{conversation ? t("online") : t("connecting")}</span>{conversation && <button type="button" className="site-chat-reset" ref={resetButton} onClick={() => setConfirmReset(true)}>{t("newChat")}</button>}</div></div>
          <button type="button" className="site-chat-close" aria-label={t("close")} onClick={() => { setConfirmReset(false); setOpen(false); }}><CloseIcon size={18} /></button>
        </header>
        <div className="site-chat-profile">
          <label>{t("name")}<input value={guestName} maxLength={160} onChange={(event) => setGuestName(event.target.value)} /></label>
          <label>{t("contact")}<input value={contact} maxLength={120} onChange={(event) => setContact(event.target.value)} /></label>
        </div>
        <div className="site-chat-messages" ref={transcript} aria-live="polite">
          {!messages.length && !loading && <p className="site-chat-intro">{t("intro")}</p>}
          {messages.map((message) => {
            const own = message.sender === "guest";
            const details = isRecord(message.booking_details) ? message.booking_details : null;
            return <article className={`site-chat-message${own ? " site-chat-message-own" : ""}${message.message_type === "booking" ? " site-chat-message-booking" : ""}`} key={message.id}>
              {message.message_type === "booking" && details
                ? <BookingSummary details={details} t={t} />
                : <p>{message.body}</p>}
              <span>{new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(message.created_at))}
                {own && <b>{message.read_at ? ` · ${t("seen")}` : ` · ${t("sent")}`}</b>}
              </span>
            </article>;
          })}
          {loading && <p className="site-chat-intro">{t("connecting")}</p>}
        </div>
        {error && <p className="site-chat-error" role="alert">{error}<button type="button" onClick={retry}>{t("retry")}</button></p>}
        <form className="site-chat-compose" onSubmit={sendMessage}>
          <textarea value={draft} maxLength={3000} rows={2} placeholder={t("messagePlaceholder")} onChange={(event) => setDraft(event.target.value)} disabled={!conversation || sending} />
          <button type="submit" className="site-chat-send" aria-label={sending ? t("sending") : t("send")} title={t("send")} disabled={!draft.trim() || !conversation || sending}><SendIcon size={18} /></button>
        </form>
        {showConfirm && <div className="site-chat-confirm" role="presentation" onKeyDown={confirmKeys} onClick={(event) => { if (event.target === event.currentTarget) cancelReset(); }}>
          <div className="site-chat-confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="site-chat-confirm-title" aria-describedby="site-chat-confirm-body">
            <span className="site-chat-confirm-icon" aria-hidden="true"><ChatIcon size={22} /></span>
            <h3 id="site-chat-confirm-title">{t("newChatTitle")}</h3>
            <p id="site-chat-confirm-body">{t("newChatBody")}</p>
            <div className="site-chat-confirm-actions">
              <button type="button" className="site-chat-confirm-accept" onClick={startNewChat}>{t("newChatAction")}</button>
              <button type="button" className="site-chat-confirm-cancel" ref={cancelButton} onClick={cancelReset}>{t("cancel")}</button>
            </div>
          </div>
        </div>}
      </section>}
      <button
        type="button"
        className={`site-chat-launcher${docked ? ` site-chat-dock-${dockSide}` : ""}${dragging ? " site-chat-dragging" : ""}`}
        style={docked ? dockStyle : position ? { left: position.x, top: position.y, right: "auto", bottom: "auto" } : undefined}
        aria-label={open ? t("close") : t("open")}
        aria-expanded={open}
        {...pointerHandlers}
        onClick={() => {
          if (consumeSuppressedClick()) return;
          setConfirmReset(false);
          setOpen((value) => !value);
        }}
      >
        {open ? <span aria-hidden="true"><CloseIcon size={26} /></span> : <span aria-hidden="true"><ChatIcon size={26} /></span>}
      </button>
    </div>
  );
}

function BookingSummary({ details, t }: { details: { [key: string]: Json | undefined }; t: ReturnType<typeof useTranslations> }) {
  const rows = [
    ["reference", textValue(details.ref_code)],
    ["guest", textValue(details.guest_name)],
    ["bookingType", textValue(details.package_name) || textValue(details.unit_names) || textValue(details.type)],
    ["date", [textValue(details.date_start), textValue(details.date_end)].filter(Boolean).join(" – ")],
    ["guests", `${textValue(details.adults)} ${t("adults")} · ${textValue(details.children)} ${t("children")}`],
    ["total", textValue(details.total_amount)],
    ["phone", textValue(details.phone)],
    ["email", textValue(details.guest_email)],
    ["notes", textValue(details.notes)],
  ].filter(([, value]) => value);

  return <div className="site-chat-booking"><strong>{t("bookingRequest")}</strong><dl>{rows.map(([label, value]) => <div key={label}><dt>{t(label as never)}</dt><dd>{value}</dd></div>)}</dl></div>;
}
