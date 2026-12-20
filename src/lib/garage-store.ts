// The one place the garage is read and saved. A guest's demo garage lives in this browser's
// storage; a signed-in user's garage lives in Supabase, where row-level security limits every
// query to that user's rows. The two never mix: nothing is copied from one to the other.
import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import {
  CATEGORIES,
  EMPTY_GARAGE,
  EXAMPLE_GARAGE,
  FUELS,
  type Category,
  type Fuel,
  type Garage,
  type MileageEntry,
  type ServiceRecord,
  type Vehicle,
} from "./garage";

const KEY = "autotrack.garage.v1";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ---- Guest garage (this browser only) ----

let guest: Garage = EXAMPLE_GARAGE;
let guestLoaded = false;

function isGarage(value: unknown): value is Garage {
  if (typeof value !== "object" || value === null) return false;
  const g = value as Record<string, unknown>;
  return (
    Array.isArray(g["vehicles"]) && Array.isArray(g["records"]) && Array.isArray(g["mileage"])
  );
}

function readGuest(): Garage {
  if (!guestLoaded) {
    guestLoaded = true;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isGarage(parsed)) guest = { ...parsed, example: parsed.example === true };
      }
    } catch {
      // Storage unavailable or unreadable: keep the example garage for this visit.
    }
  }
  return guest;
}

function writeGuest(next: Garage) {
  guest = next;
  guestLoaded = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the change still shows until the page is closed.
  }
  emit();
}

// ---- Account garage (Supabase) ----

export interface GarageSession {
  /** False until we know whether someone is signed in. */
  ready: boolean;
  /** The signed-in user's id, or null for a guest. */
  userId: string | null;
  loading: boolean;
  failed: boolean;
}

const INITIAL_SESSION: GarageSession = { ready: false, userId: null, loading: false, failed: false };
let session: GarageSession = INITIAL_SESSION;
let account: Garage = EMPTY_GARAGE;
let loadToken = 0;

const isFuel = (v: string): v is Fuel => (FUELS as readonly string[]).includes(v);
const isCategory = (v: string): v is Category => (CATEGORIES as readonly string[]).includes(v);

function vehicleFromRow(row: Tables<"vehicles">): Vehicle {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    year: row.year,
    plate: row.plate,
    fuel: isFuel(row.fuel) ? row.fuel : "petrol",
    startMileage: row.start_mileage,
    registrationExpires: row.registration_expires ?? "",
  };
}

function recordFromRow(row: Tables<"expenses">): ServiceRecord {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    date: row.date,
    category: isCategory(row.category) ? row.category : "other",
    description: row.description,
    mileage: row.mileage,
    cost: Number(row.cost),
    workshop: row.workshop ?? "",
  };
}

function mileageFromRow(row: Tables<"mileage_logs">): MileageEntry {
  return { id: row.id, vehicleId: row.vehicle_id, date: row.date, km: row.km };
}

async function loadAccount(userId: string) {
  const token = ++loadToken;
  session = { ready: true, userId, loading: true, failed: false };
  emit();
  const [vehicles, expenses, mileage] = await Promise.all([
    supabase.from("vehicles").select("*").order("created_at"),
    supabase.from("expenses").select("*").order("date"),
    supabase.from("mileage_logs").select("*").order("date"),
  ]);
  if (token !== loadToken) return;
  if (vehicles.error || expenses.error || mileage.error) {
    session = { ready: true, userId, loading: false, failed: true };
  } else {
    account = {
      example: false,
      vehicles: vehicles.data.map(vehicleFromRow),
      records: expenses.data.map(recordFromRow),
      mileage: mileage.data.map(mileageFromRow),
    };
    session = { ready: true, userId, loading: false, failed: false };
  }
  emit();
}

/** Called by the sign-in state: switches between the guest garage and a user's own garage. */
export function setGarageUser(userId: string | null) {
  if (session.ready && session.userId === userId) return;
  loadToken++;
  account = EMPTY_GARAGE;
  if (userId === null) {
    session = { ready: true, userId: null, loading: false, failed: false };
    emit();
    return;
  }
  void loadAccount(userId);
}

export function reloadGarage() {
  if (session.userId !== null) void loadAccount(session.userId);
}

export function getGarage(): Garage {
  return session.userId === null ? readGuest() : account;
}

export function getGarageSession(): GarageSession {
  return session;
}

export function useGarage(): Garage {
  return useSyncExternalStore(subscribe, getGarage, () => EXAMPLE_GARAGE);
}

export function useGarageSession(): GarageSession {
  return useSyncExternalStore(subscribe, getGarageSession, () => INITIAL_SESSION);
}

const newId = () => crypto.randomUUID();

/** Applies a change to the account garage, unless the user changed while it was being saved. */
function patchAccount(userId: string, change: (g: Garage) => Garage) {
  if (session.userId !== userId) return;
  account = change(account);
  emit();
}

// Every action rejects when the change could not be saved; nothing is shown as saved until it is.
export const garageActions = {
  async addVehicle(input: Omit<Vehicle, "id">): Promise<Vehicle> {
    const userId = session.userId;
    if (userId === null) {
      const vehicle: Vehicle = { ...input, id: newId() };
      const g = readGuest();
      writeGuest({ ...g, vehicles: [...g.vehicles, vehicle] });
      return vehicle;
    }
    const { data, error } = await supabase
      .from("vehicles")
      .insert({
        user_id: userId,
        make: input.make,
        model: input.model,
        year: input.year,
        plate: input.plate,
        fuel: input.fuel,
        start_mileage: input.startMileage,
        registration_expires: input.registrationExpires || null,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const vehicle = vehicleFromRow(data);
    patchAccount(userId, (g) => ({ ...g, vehicles: [...g.vehicles, vehicle] }));
    return vehicle;
  },
  async removeVehicle(id: string): Promise<void> {
    const userId = session.userId;
    const without = (g: Garage): Garage => ({
      ...g,
      vehicles: g.vehicles.filter((v) => v.id !== id),
      records: g.records.filter((r) => r.vehicleId !== id),
      mileage: g.mileage.filter((m) => m.vehicleId !== id),
    });
    if (userId === null) {
      writeGuest(without(readGuest()));
      return;
    }
    // The database deletes the vehicle's expenses and mileage with it.
    const { error } = await supabase.from("vehicles").delete().eq("id", id);
    if (error) throw new Error(error.message);
    patchAccount(userId, without);
  },
  async addRecord(input: Omit<ServiceRecord, "id">): Promise<void> {
    const userId = session.userId;
    if (userId === null) {
      const g = readGuest();
      writeGuest({ ...g, records: [...g.records, { ...input, id: newId() }] });
      return;
    }
    const { data, error } = await supabase
      .from("expenses")
      .insert({
        user_id: userId,
        vehicle_id: input.vehicleId,
        date: input.date,
        category: input.category,
        description: input.description,
        mileage: input.mileage,
        cost: input.cost,
        workshop: input.workshop,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const record = recordFromRow(data);
    patchAccount(userId, (g) => ({ ...g, records: [...g.records, record] }));
  },
  async removeRecord(id: string): Promise<void> {
    const userId = session.userId;
    const without = (g: Garage): Garage => ({ ...g, records: g.records.filter((r) => r.id !== id) });
    if (userId === null) {
      writeGuest(without(readGuest()));
      return;
    }
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) throw new Error(error.message);
    patchAccount(userId, without);
  },
  async addMileage(input: Omit<MileageEntry, "id">): Promise<void> {
    const userId = session.userId;
    if (userId === null) {
      const g = readGuest();
      writeGuest({ ...g, mileage: [...g.mileage, { ...input, id: newId() }] });
      return;
    }
    const { data, error } = await supabase
      .from("mileage_logs")
      .insert({ user_id: userId, vehicle_id: input.vehicleId, date: input.date, km: input.km })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const entry = mileageFromRow(data);
    patchAccount(userId, (g) => ({ ...g, mileage: [...g.mileage, entry] }));
  },
  async removeMileage(id: string): Promise<void> {
    const userId = session.userId;
    const without = (g: Garage): Garage => ({ ...g, mileage: g.mileage.filter((m) => m.id !== id) });
    if (userId === null) {
      writeGuest(without(readGuest()));
      return;
    }
    const { error } = await supabase.from("mileage_logs").delete().eq("id", id);
    if (error) throw new Error(error.message);
    patchAccount(userId, without);
  },
  // Example data belongs to the guest demo only; it is never put into an account.
  startEmpty() {
    if (session.userId === null) writeGuest(EMPTY_GARAGE);
  },
  loadExamples() {
    if (session.userId === null) writeGuest(EXAMPLE_GARAGE);
  },
};
