"use client";

import { useEffect, useState } from "react";
import {
  AllSitePageContents,
  DEFAULT_GLOBAL_CONTENT,
  GlobalBrandContent,
  SitePageKey,
} from "./pageContentDefaults";

/**
 * Fetches the latest CMS payload for a given page key from the no-store public
 * endpoint, ignoring transient network or test-environment errors.
 */
async function fetchLatestCmsPayload(pageKey: SitePageKey) {
  if (typeof window === "undefined" || typeof fetch !== "function") return null;
  const res = await fetch(`/api/cms/content?page=${pageKey}&t=${Date.now()}`, {
    cache: "no-store",
  });
  if (!res || !res.ok) return null;
  const data = await res.json();
  return data?.success ? data : null;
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
      try {
        const data = await fetchLatestCmsPayload(pageKey);
        if (!active || !data) return;
        if (data.content) setContent(data.content);
        if (data.global) setGlobalContent(data.global);
      } catch {
        // Retain SSR content on transient failure or JSDOM unit tests
      }
    };

    sync();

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

    const sync = async () => {
      try {
        const data = await fetchLatestCmsPayload("global");
        if (!active || !data?.content) return;
        setGlobalContent(data.content);
      } catch {
        // Retain SSR globalContent on transient failure or unit tests
      }
    };

    sync();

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
  }, []);

  return globalContent;
}
