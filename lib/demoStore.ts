// lib/demoStore.ts
"use client";

/**
 * Local-only demo store (no backend). Keeps the app "presentable" for investor demos.
 * - Persists to localStorage
 * - Exposes a single API surface your pages can import from WITHOUT missing exports
 * - Includes image helpers (resize/crop to dataURL) for avatar + banner
 */

import { useSyncExternalStore } from "react";
import {
  computeReputationSignal,
  type VowchCategory,
  type VowchInput,
  type RoleTier,
} from "@/lib/reputation";

/* =========================
   Types
========================= */

export type Plan = "FREE" | "PLUS" | "PRO";

export type DemoVowch = VowchInput & {
  id: string;
  person: string; // receiver display name (demo-only)
  pinned: boolean;

  // timestamps for decay/aging rules
  createdAt: string; // ISO
  refreshedAt: string | null; // ISO or null
  revokedAt: string | null; // ISO or null
};

export type DemoNotificationType =
  | "TIME_DECAY"
  | "REQUEST_UPDATE"
  | "VOWCH_UPDATE"
  | "RESUME_REQUEST"
  | "VOWCH_REQUEST"
  | "GENERAL";

export type DemoNotification = {
  id: string;
  type: DemoNotificationType;
  message: string;
  createdAt: string; // ISO
  read: boolean;
};

export type DemoVowchRequest = {
  id: string;
  fromName: string;
  toHandle: string;
  message?: string;
  createdAt: string; // ISO
  status: "OPEN" | "CLOSED";
};

export type DemoProfile = {
  handle: string;
  name: string;
  title: string;
  city: string;
  state: string;
  summary: string;

  // local demo images (dataURL)
  profileImage?: string; // dataURL
  bannerImage?: string; // dataURL

  primaryFields: string[]; // up to 3
  signalPublic: boolean; // privacy toggle (public/private)
};

export type DemoState = {
  plan: Plan;
  profile: DemoProfile;

  vowches: DemoVowch[];

  // monthly give limit
  issuedMonthKey: string;
  issuedThisMonth: number;

  notifications: DemoNotification[];
  requests: DemoVowchRequest[];
};

/* =========================
   Storage + State
========================= */

const STORAGE_KEY = "vowchedme_demo_store_v2";

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function isoNow() {
  return new Date().toISOString();
}

function uid(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function monthKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function defaultState(): DemoState {
  return {
    plan: "FREE",
    profile: {
      handle: "que",
      name: "Que Ewing",
      title: "Founder – Chief Marketing Officer",
      city: "Houston",
      state: "Texas",
      summary: "",
      profileImage: "",
      bannerImage: "",
      primaryFields: ["Oil & Gas", "Energy", "Tech"],
      signalPublic: true,
    },
    vowches: [],
    issuedMonthKey: monthKey(),
    issuedThisMonth: 0,
    notifications: [],
    requests: [],
  };
}

let state: DemoState = (() => {
  const fromStorage = safeParse<DemoState>(
    typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null
  );

  const base = fromStorage ?? defaultState();

  // reset monthly counter if month changed
  const mk = monthKey();
  if (base.issuedMonthKey !== mk) {
    base.issuedMonthKey = mk;
    base.issuedThisMonth = 0;
  }

  // ensure arrays exist
  base.vowches ??= [];
  base.notifications ??= [];
  base.requests ??= [];

  // ensure profile keys exist
  base.profile ??= defaultState().profile;
  base.profile.primaryFields ??= [];
  if (typeof base.profile.signalPublic !== "boolean") base.profile.signalPublic = true;

  return base;
})();

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // If this fails it's usually because images are too big.
    // Our resize helpers should prevent it, but we don't crash the demo.
  }
}

function commit(next: DemoState) {
  state = next;
  persist();
  notify();
}

export function useDemoStore() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state
  );
}

/* =========================
   Plan + Limits
========================= */

export function setPlan(plan: Plan) {
  commit({ ...state, plan });
}

function planPinLimit(plan: Plan) {
  if (plan === "FREE") return 3;
  if (plan === "PLUS") return 6;
  return 12;
}

function monthlyGiveLimit(plan: Plan) {
  // your rule: max 3 vowches per month (no rollover)
  // if you later want to raise by plan, change here.
  return 3;
}

export function remainingMonthlyVowches() {
  const mk = monthKey();
  const used = state.issuedMonthKey === mk ? state.issuedThisMonth : 0;
  const limit = monthlyGiveLimit(state.plan);
  return Math.max(limit - used, 0);
}

export function canIssueVowchNow() {
  return remainingMonthlyVowches() > 0;
}

/* =========================
   Vowches
========================= */

export function addVowch(
  input: Omit<DemoVowch, "id" | "createdAt" | "refreshedAt" | "revokedAt" | "pinned">
) {
  if (!canIssueVowchNow()) return;

  const mk = monthKey();
  const nextIssuedThisMonth = state.issuedMonthKey === mk ? state.issuedThisMonth + 1 : 1;

  const vowch: DemoVowch = {
    ...input,
    id: uid("vowch"),
    createdAt: isoNow(),
    refreshedAt: null,
    revokedAt: null,
    pinned: false,
  };

  commit({
    ...state,
    vowches: [vowch, ...state.vowches],
    issuedMonthKey: mk,
    issuedThisMonth: nextIssuedThisMonth,
  });

  addNotification({
    type: "VOWCH_UPDATE",
    message: `New vowch added (${vowch.voucherRoleTier}).`,
  });
}

export function togglePin(vowchId: string) {
  const limit = planPinLimit(state.plan);
  const pinnedCount = state.vowches.filter((v) => v.pinned).length;

  const next = state.vowches.map((v) => {
    if (v.id !== vowchId) return v;

    if (v.pinned) {
      return { ...v, pinned: false };
    }

    if (pinnedCount >= limit) return v;
    return { ...v, pinned: true };
  });

  commit({ ...state, vowches: next });
}

export function clearVowches() {
  commit({
    ...state,
    vowches: [],
    issuedMonthKey: monthKey(),
    issuedThisMonth: 0,
  });
}

/* =========================
   Signal (score)
========================= */

export function getSignal() {
  return computeReputationSignal(state.vowches);
}

export function setSignalPublic(isPublic: boolean) {
  commit({
    ...state,
    profile: { ...state.profile, signalPublic: isPublic },
  });
}

/* =========================
   Profile fields
========================= */

export function updateProfile(patch: Partial<DemoProfile>) {
  commit({
    ...state,
    profile: { ...state.profile, ...patch },
  });
}

/* =========================
   Notifications
========================= */

export function addNotification(input: { type: DemoNotificationType; message: string }) {
  const n: DemoNotification = {
    id: uid("notif"),
    type: input.type,
    message: input.message,
    createdAt: isoNow(),
    read: false,
  };

  commit({
    ...state,
    notifications: [n, ...state.notifications],
  });
}

export function markAllRead() {
  commit({
    ...state,
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  });
}

/* =========================
   Vowch Requests (demo)
========================= */

export function requestVowch(input: Omit<DemoVowchRequest, "id" | "createdAt" | "status">) {
  const r: DemoVowchRequest = {
    id: uid("req"),
    createdAt: isoNow(),
    status: "OPEN",
    ...input,
  };

  commit({
    ...state,
    requests: [r, ...state.requests],
  });

  addNotification({
    type: "VOWCH_REQUEST",
    message: `${r.fromName} requested a vowch.`,
  });
}

export function closeRequest(requestId: string) {
  commit({
    ...state,
    requests: state.requests.map((r) => (r.id === requestId ? { ...r, status: "CLOSED" } : r)),
  });
}

/* =========================
   Image Upload Helpers (auto resize/crop)
   - Stores dataURL strings in profileImage/bannerImage
   - Use these from your page inputs
========================= */

type FitMode = "cover" | "contain";

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };
    img.src = url;
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement, quality = 0.9) {
  // Use JPEG for banners to keep size smaller; PNG for avatars if needed.
  // We'll default to JPEG to reduce localStorage size.
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Resizes/crops image to exact output size.
 * - cover: fills output and crops overflow (good for banners)
 * - contain: fits inside output (good if you don't want cropping)
 */
export async function fileToDataUrl(
  file: File,
  opts: {
    width: number;
    height: number;
    fit?: FitMode;
    quality?: number;
    background?: string; // used for contain mode
  }
): Promise<string> {
  const img = await loadImageFromFile(file);
  const fit = opts.fit ?? "cover";
  const quality = opts.quality ?? 0.9;

  const outW = opts.width;
  const outH = opts.height;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  // optional background (contain mode)
  if (fit === "contain" && opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, outW, outH);
  }

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  if (fit === "cover") {
    const scale = Math.max(outW / srcW, outH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (outW - drawW) / 2;
    const dy = (outH - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    const scale = Math.min(outW / srcW, outH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (outW - drawW) / 2;
    const dy = (outH - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  return canvasToDataUrl(canvas, quality);
}

/**
 * Banner: auto-crop to look perfect.
 * Suggested: 1400x420 (wide, crisp, manageable size)
 */
export async function updateBannerFromFile(file: File) {
  const dataUrl = await fileToDataUrl(file, {
    width: 1400,
    height: 420,
    fit: "cover",
    quality: 0.88,
  });

  commit({
    ...state,
    profile: { ...state.profile, bannerImage: dataUrl },
  });
}

/**
 * Avatar: square crop.
 * Suggested: 480x480
 */
export async function updateProfileFromFile(file: File) {
  const dataUrl = await fileToDataUrl(file, {
    width: 480,
    height: 480,
    fit: "cover",
    quality: 0.9,
  });

  commit({
    ...state,
    profile: { ...state.profile, profileImage: dataUrl },
  });
}

// If you already have a dataURL (from some other source), these still work:
export function updateBannerImage(dataUrl: string) {
  commit({ ...state, profile: { ...state.profile, bannerImage: dataUrl } });
}
export function updateProfileImage(dataUrl: string) {
  commit({ ...state, profile: { ...state.profile, profileImage: dataUrl } });
}

// Remove buttons:
export function removeBannerImage() {
  commit({ ...state, profile: { ...state.profile, bannerImage: "" } });
}
export function removeProfileImage() {
  commit({ ...state, profile: { ...state.profile, profileImage: "" } });
}

/* =========================
   Small utilities some pages expect
========================= */

export function getState() {
  return state;
}

export function resetDemoStore() {
  commit(defaultState());
}
