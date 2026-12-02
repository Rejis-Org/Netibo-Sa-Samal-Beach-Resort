// A guest chat belongs to the browser tab that started it. The Supabase guest session lives in a cookie that every
// tab in the browser shares, so this per-tab marker is how the chat tells "my own conversation" apart from one left
// behind by someone who used this browser earlier (a shared or test computer).
const TAB_KEY = "netibo-chat-tab";

export function tabOwnsChat() {
  try {
    return window.sessionStorage.getItem(TAB_KEY) !== null;
  } catch {
    return false;
  }
}

export function claimChatTab(value = "1") {
  try {
    window.sessionStorage.setItem(TAB_KEY, value);
  } catch {
    // Storage can be blocked; the chat then starts fresh on each page load, which is the private choice.
  }
}

export function releaseChatTab() {
  try {
    window.sessionStorage.removeItem(TAB_KEY);
  } catch {
    // Nothing to release when storage is blocked.
  }
}
