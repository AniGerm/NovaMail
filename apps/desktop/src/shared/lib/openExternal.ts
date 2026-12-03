import { open as openUrl } from "@tauri-apps/plugin-shell";

function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/** URLs that belong to the NovaMail shell itself (must stay in-webview). */
export function isNovaMailAppUrl(url: URL): boolean {
  const protocol = url.protocol.toLowerCase();
  if (protocol === "tauri:" || protocol === "asset:" || protocol === "ipc:") {
    return true;
  }
  if (protocol !== "http:" && protocol !== "https:") {
    return false;
  }
  const host = url.hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "tauri.localhost" ||
    host === "asset.localhost" ||
    host === "ipc.localhost"
  );
}

function parseHref(href: string): URL | null {
  try {
    return new URL(href);
  } catch {
    // Relative / protocol-relative — resolve against the app origin when available.
    const base =
      typeof window !== "undefined" && window.location?.href
        ? window.location.href
        : "http://localhost/";
    try {
      return new URL(href, base);
    } catch {
      return null;
    }
  }
}

/** Open http(s)/mailto/tel in the system handler — never navigate the app webview. */
export async function openExternal(href: string): Promise<void> {
  const trimmed = href.trim();
  if (!trimmed) return;

  const url = parseHref(trimmed);
  if (!url) return;

  const protocol = url.protocol.toLowerCase();
  if (
    protocol !== "http:" &&
    protocol !== "https:" &&
    protocol !== "mailto:" &&
    protocol !== "tel:"
  ) {
    return;
  }
  if (isNovaMailAppUrl(url)) {
    return;
  }

  if (isTauri()) {
    await openUrl(url.toString());
    return;
  }
  window.open(url.toString(), "_blank", "noopener,noreferrer");
}

/** True when this href must not navigate the NovaMail webview. */
export function isExternalAppHref(href: string | null | undefined): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith("#")) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("data:")) return true;
  const url = parseHref(trimmed);
  if (!url) return false;
  const protocol = url.protocol.toLowerCase();
  if (
    protocol !== "http:" &&
    protocol !== "https:" &&
    protocol !== "mailto:" &&
    protocol !== "tel:"
  ) {
    return false;
  }
  if (protocol === "http:" || protocol === "https:") {
    return !isNovaMailAppUrl(url);
  }
  return true;
}
