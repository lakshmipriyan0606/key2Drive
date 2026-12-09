"use client";

import { useEffect, useState } from "react";
import {
  AllSitePageContents,
  DEFAULT_GLOBAL_CONTENT,
  GlobalBrandContent,
  SitePageKey,
} from "./pageContentDefaults";

interface CachedEntry {
  data: { content?: unknown; global?: GlobalBrandContent } | null;
  fetchedAt: number;
}

const CLIENT_DEDUPE_MS = 5000;
const inFlightRequests = new Map<string, Promise<CachedEntry["data"]>>();
const recentPayloads = new Map<SitePageKey, CachedEntry>();
const globalSubscribers = new Set<(g: GlobalBrandContent) => void>();

function publishGlobalUpdate(nextGlobal?: GlobalBrandContent) {
  if (!nextGlobal) return;
  recentPayloads.set("global", {
    data: { content: nextGlobal },
    fetchedAt: Date.now(),
  });
  for (const listener of globalSubscribers) {
    listener(nextGlobal);
  }
}

/**
 * Deduplicates concurrent and back-to-back CMS fetches across Header, Footer,
 * FloatingContactBar, and page components within a short client window.
 */
async function fetchLatestCmsPayload(pageKey: SitePageKey): Promise<CachedEntry["data"]> {
  if (typeof window === "undefined" || typeof fetch !== "function") return null;

  const cached = recentPayloads.get(pageKey);
  if (cached && Date.now() - cached.fetchedAt < CLIENT_DEDUPE_MS) {
    return cached.data;
  }

  const existing = inFlightRequests.get(pageKey);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(`/api/cms/content?page=${pageKey}&t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!res || !res.ok) return null;
      const json = await res.json();
      if (!json?.success) return null;
      const payload = { content: json.content, global: json.global };
      recentPayloads.set(pageKey, { data: payload, fetchedAt: Date.now() });
      if (pageKey === "global" && json.content) {
        publishGlobalUpdate(json.content as GlobalBrandContent);
      } else if (json.global) {
        publishGlobalUpdate(json.global as GlobalBrandContent);
      }
      return payload;
    } catch {
      return null;
    } finally {
      inFlightRequests.delete(pageKey);
    }
  })();

  inFlightRequests.set(pageKey, promise);
  return promise;
}

/**
 * Subscribes a public client page to fresh CMS content & global brand settings
 * while keeping the SSR-rendered initial props to prevent any layout shift.
 */
export function useLiveCmsContent<K extends Exclude<SitePageKey, "global">>(
  pageKey: K,
  initialContent: AllSitePageContents[K],
  initialGlobal: GlobalBrandContent = DEFAULT_GLOBAL_CONTENT
) {
  const [content, setContent] = useState<AllSitePageContents[K]>(initialContent);
  const [globalContent, setGlobalContent] = useState<GlobalBrandContent>(initialGlobal);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  useEffect(() => {
    setGlobalContent(initialGlobal);
  }, [initialGlobal]);

  useEffect(() => {
    let active = true;

    const sync = async () => {
      const data = await fetchLatestCmsPayload(pageKey);
      if (!active || !data) return;
      if (data.content) setContent(data.content as AllSitePageContents[K]);
      if (data.global) setGlobalContent(data.global);
    };

    // Skip immediate re-fetch right after initial SSR document load (<5s),
    // but sync cleanly on subsequent client-side navigations.
    if (typeof performance === "undefined" || performance.now() > CLIENT_DEDUPE_MS) {
      sync();
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "hidden") return;
      sync();
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [pageKey]);

  return { content, globalContent };
}

/**
 * Keeps chrome components (Header, Footer, FloatingContactBar) synced with the
 * latest Global Brand & Contact CMS updates across client navigation and focus.
 */
export function useLiveGlobalContent(
  initialGlobal: GlobalBrandContent = DEFAULT_GLOBAL_CONTENT
): GlobalBrandContent {
  const [globalContent, setGlobalContent] = useState<GlobalBrandContent>(initialGlobal);

  useEffect(() => {
    setGlobalContent(initialGlobal);
  }, [initialGlobal]);

  useEffect(() => {
    let active = true;
    const onUpdate = (nextGlobal: GlobalBrandContent) => {
      if (active) setGlobalContent(nextGlobal);
    };
    globalSubscribers.add(onUpdate);

    const sync = async () => {
      const data = await fetchLatestCmsPayload("global");
      if (!active || !data?.content) return;
      setGlobalContent(data.content as GlobalBrandContent);
    };

    if (typeof performance === "undefined" || performance.now() > CLIENT_DEDUPE_MS) {
      sync();
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "hidden") return;
      sync();
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    return () => {
      active = false;
      globalSubscribers.delete(onUpdate);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, []);

  return globalContent;
}
