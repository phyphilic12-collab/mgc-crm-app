/**
 * supabaseClient.js
 *
 * Central Supabase client. Import this wherever you need DB / auth access.
 *
 * Setup:
 *   1. npm install @supabase/supabase-js
 *   2. Create .env (Vite) or .env.local (CRA / Next.js):
 *        VITE_SUPABASE_URL=https://your-project.supabase.co
 *        VITE_SUPABASE_ANON_KEY=your-anon-key
 *   3. import { supabase } from './supabaseClient'
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase credentials. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

/* ─── Auth helpers ─────────────────────────────────────────────────────────── */

export const signIn = (email, password) =>
  supabase.auth.signInWithPassword({ email, password });

export const signOut = () =>
  supabase.auth.signOut();

export const signUp = (email, password, name, role = "field") =>
  supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });

export const getSession = () =>
  supabase.auth.getSession();

/* ─── Data helpers ─────────────────────────────────────────────────────────── */
// These mirror the CRUD functions in App.jsx so you can swap them in
// one-for-one when moving from local-only to full Supabase persistence.

export const db = {
  /* Profiles */
  getProfiles: () =>
    supabase.from("profiles").select("*").order("created_at"),

  /* Properties */
  getProperties: () =>
    supabase.from("properties").select("*").order("created_at", { ascending: false }),
  upsertProperty: (row) =>
    supabase.from("properties").upsert(row).select().single(),
  deleteProperty: (id) =>
    supabase.from("properties").delete().eq("id", id),

  /* Brands */
  getBrands: () =>
    supabase.from("brands").select("*").order("created_at", { ascending: false }),
  upsertBrand: (row) =>
    supabase.from("brands").upsert(row).select().single(),
  deleteBrand: (id) =>
    supabase.from("brands").delete().eq("id", id),

  /* Deals */
  getDeals: () =>
    supabase.from("deals").select("*").order("created_at", { ascending: false }),
  upsertDeal: (row) =>
    supabase.from("deals").upsert(row).select().single(),
  deleteDeal: (id) =>
    supabase.from("deals").delete().eq("id", id),

  /* Tasks */
  getTasks: () =>
    supabase.from("tasks").select("*").order("due"),
  upsertTask: (row) =>
    supabase.from("tasks").upsert(row).select().single(),
  deleteTask: (id) =>
    supabase.from("tasks").delete().eq("id", id),
};

/* ─── Realtime subscription helper ─────────────────────────────────────────── */
/**
 * subscribeToAll(onUpdate)
 *
 * Subscribes to INSERT/UPDATE/DELETE events on all CRM tables.
 * Calls onUpdate() whenever any change occurs so the UI can re-fetch.
 *
 * Usage in App.jsx:
 *   useEffect(() => {
 *     const unsub = subscribeToAll(() => refetchAll());
 *     return unsub;
 *   }, []);
 */
export const subscribeToAll = (onUpdate) => {
  const channel = supabase
    .channel("crm_changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "properties" }, onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "brands" },     onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "deals" },      onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "tasks" },      onUpdate)
    .subscribe();

  return () => channel.unsubscribe();
};
