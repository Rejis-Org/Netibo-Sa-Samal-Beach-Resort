/** Time for the leaves to cover the screen. Slower = calmer. */
export const COVER_MS = 900;
/** Time for the leaves to leave again. */
export const REVEAL_MS = 800;
/**
 * Shortest time from the click until the reveal may begin: the full cover plus a short look at the logo.
 * After this, the reveal starts as soon as the next page is on screen, so the wait follows the real load time.
 */
export const MIN_COVER_MS = COVER_MS + 200;
/** Longest the screen stays covered, even if the navigation is slow or fails. */
export const FAILSAFE_MS = 5000;
