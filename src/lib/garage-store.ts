// The one place the garage is read and saved. It lives in this browser's storage for now;
// moving it to a database later means changing only this file.
import { useSyncExternalStore } from "react";
import {
  EMPTY_GARAGE,
  EXAMPLE_GARAGE,
  type Garage,
  type MileageEntry,
  type ServiceRecord,
  type Vehicle,
} from "./garage";

const KEY = "autotrack.garage.v1";
const listeners = new Set<() => void>();
let cache: Garage = EXAMPLE_GARAGE;
let loaded = false;

function isGarage(value: unknown): value is Garage {
  if (typeof value !== "object" || value === null) return false;
  const g = value as Record<string, unknown>;
  return (
    Array.isArray(g["vehicles"]) && Array.isArray(g["records"]) && Array.isArray(g["mileage"])
  );
}

function read(): Garage {
  if (!loaded) {
    loaded = true;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isGarage(parsed)) cache = { ...parsed, example: parsed.example === true };
      }
    } catch {
      // Storage unavailable or unreadable: keep the example garage for this visit.
    }
  }
  return cache;
}

function write(next: Garage) {
  cache = next;
  loaded = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the change still shows until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGarage(): Garage {
  return useSyncExternalStore(subscribe, read, () => EXAMPLE_GARAGE);
}

const newId = () => crypto.randomUUID();

export const garageActions = {
  addVehicle(input: Omit<Vehicle, "id">): Vehicle {
    const vehicle: Vehicle = { ...input, id: newId() };
    const g = read();
    write({ ...g, vehicles: [...g.vehicles, vehicle] });
    return vehicle;
  },
  removeVehicle(id: string) {
    const g = read();
    write({
      ...g,
      vehicles: g.vehicles.filter((v) => v.id !== id),
      records: g.records.filter((r) => r.vehicleId !== id),
      mileage: g.mileage.filter((m) => m.vehicleId !== id),
    });
  },
  addRecord(input: Omit<ServiceRecord, "id">) {
    const g = read();
    write({ ...g, records: [...g.records, { ...input, id: newId() }] });
  },
  removeRecord(id: string) {
    const g = read();
    write({ ...g, records: g.records.filter((r) => r.id !== id) });
  },
  addMileage(input: Omit<MileageEntry, "id">) {
    const g = read();
    write({ ...g, mileage: [...g.mileage, { ...input, id: newId() }] });
  },
  removeMileage(id: string) {
    const g = read();
    write({ ...g, mileage: g.mileage.filter((m) => m.id !== id) });
  },
  startEmpty() {
    write(EMPTY_GARAGE);
  },
  loadExamples() {
    write(EXAMPLE_GARAGE);
  },
};
