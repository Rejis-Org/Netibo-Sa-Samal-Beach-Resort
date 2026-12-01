import type { ToastItem } from "@/components/toast-stack";

export const errorMessages: Record<string, string> = {
  unit: "Please check the unit fields and try saving again.",
  unitInUse:
    "This cottage or room already has bookings, so it can't be deleted. Turn off \"Show on public site\" to hide it instead.",
  package: "Please check the package fields and try saving again.",
  corkage: "Please check the corkage list. Each item needs a name and a fee.",
  settings: "Please check the setting value and try saving again.",
  access: "Only the owner account can change resort settings.",
  booking: "That booking could not be updated. Refresh the list and try again.",
  deadline: "Set a payment deadline in Resort settings before approving a request.",
  conflict: "Those dates were just taken by another approved booking. The request remains pending.",
  manual: "That booking could not be saved. Check the details; the date or place may already be taken.",
  blocked: "That closed date could not be saved or removed. Check it and try again.",
  blockedExists: "That date is already closed.",
  blockedConflict: "That date already has an approved or confirmed booking. Cancel that booking first.",
  extend: "That stay could not be extended. Only confirmed or awaiting-payment room bookings can be extended.",
  extendConflict: "Those extra days are already booked or closed, so the stay was not extended.",
  price:
    "The price could not be calculated because a price or entrance fee is missing. Check the catalog and try again.",
  checkin: "That check-in or check-out could not be saved. Refresh the logbook and try again.",
  alreadyIn: "That booking is already checked in.",
};

export const savedMessages: Record<string, string> = {
  manual: "Booking saved. The date is now on the calendar.",
  unitAdded: "Cottage or room added. The public pages now show the latest catalog.",
  unitDeleted: "Cottage or room deleted.",
  corkage: "Corkage list saved. It now shows in the booking forms.",
  booking: "Booking updated.",
  extended: "The stay was extended.",
  checkin: "Guest checked in.",
  checkout: "Guest checked out.",
};

export type Flash = { error?: string; saved?: string; receipt?: string };

// Yellow warnings: the admin needs to fix an input or a rule stopped the action. Everything else that fails is red.
const warningErrors = new Set([
  "unit",
  "package",
  "corkage",
  "settings",
  "access",
  "deadline",
  "conflict",
  "blockedExists",
  "blockedConflict",
  "extendConflict",
  "alreadyIn",
  "price",
]);

function lookup(messages: Record<string, string>, key: string) {
  return Object.hasOwn(messages, key) ? messages[key] : undefined;
}

/** The floating messages for a page: what was just saved, what went wrong, and a failed data load. */
export function flashToasts(flash: Flash | undefined, loadFailed?: boolean): ToastItem[] {
  const items: ToastItem[] = [];
  if (flash?.saved) {
    const receiptId = flash.receipt && /^[0-9a-f-]{36}$/i.test(flash.receipt) ? flash.receipt : null;
    items.push({
      id: `saved:${flash.saved}`,
      tone: "success",
      message: lookup(savedMessages, flash.saved) ?? "Changes saved. The public pages now show the latest catalog.",
      link: receiptId ? { href: `/admin/receipt/${receiptId}`, label: "Open the receipt" } : undefined,
      clear: ["saved", "receipt"],
    });
  }
  if (flash?.error) {
    items.push({
      id: `error:${flash.error}`,
      tone: warningErrors.has(flash.error) ? "warning" : "error",
      message:
        lookup(errorMessages, flash.error) ?? "Something went wrong. Try again or check the database connection.",
      clear: ["error"],
    });
  }
  if (loadFailed) {
    items.push({
      id: "load-failed",
      tone: "error",
      message: "Could not load resort data. Confirm that `supabase/schema.sql` has been run in this project.",
    });
  }
  return items;
}
