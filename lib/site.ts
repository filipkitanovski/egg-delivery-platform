import type { StoreSettings } from "./types";

/** Editable fallback brand identity (used until store_settings is filled in admin). */
export const FALLBACK_SETTINGS: StoreSettings = {
  id: true,
  store_name: "ЈајцеДоДома",
  // TODO(owner): внесете вистински телефон/е-пошта/адреса во админ панелот.
  contact_phone: null,
  contact_email: null,
  business_address: null,
  facebook_url: null,
  instagram_url: null,
  working_hours: "Пон–Саб 08:00–20:00",
  minimum_order: 200,
  free_delivery_threshold: 600,
  default_delivery_fee: 50,
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://egg-delivery-platform.vercel.app";

export const HERO_IMAGE =
  "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=2000&q=80";
