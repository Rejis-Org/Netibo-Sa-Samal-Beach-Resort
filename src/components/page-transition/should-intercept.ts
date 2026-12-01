/** Returns true only for a plain left click that moves to another public page of this site. */
export function shouldIntercept(event: MouseEvent): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (!(event.target instanceof Element)) return false;

  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return false;
  if (link.hasAttribute("download") || (link.target && link.target !== "_self")) return false;
  if (link.closest("[data-no-transition]")) return false;

  // Also rules out mailto: and tel:, whose origin never matches.
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  // Covers hash-only links, the current URL and query-only changes: the page itself stays.
  if (url.pathname === window.location.pathname) return false;
  // Admin, API routes and files are not public pages.
  if (/^\/(admin|api)(\/|$)/.test(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname)) return false;

  return true;
}
