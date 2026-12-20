import { beforeEach, describe, expect, it, vi } from "vitest";

const GUEST_KEY = "autotrack.garage.v1";

const db = vi.hoisted(() => {
  const inserts: { table: string; row: Record<string, unknown> }[] = [];
  const rows: Record<string, Record<string, unknown>[]> = {
    vehicles: [
      {
        id: "db-car",
        user_id: "user-1",
        make: "Škoda",
        model: "Octavia",
        year: 2018,
        plate: "T11-M-222",
        fuel: "diesel",
        start_mileage: 90000,
        registration_expires: null,
        created_at: null,
      },
    ],
    expenses: [],
    mileage_logs: [],
  };
  const from = vi.fn((table: string) => {
    let result: unknown = { data: rows[table] ?? [], error: null };
    const query = {
      select: () => query,
      order: () => query,
      eq: () => query,
      single: () => query,
      delete: () => {
        result = { error: null };
        return query;
      },
      insert: (row: Record<string, unknown>) => {
        inserts.push({ table, row });
        result = { data: { created_at: null, ...row, id: "db-new" }, error: null };
        return query;
      },
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve),
    };
    return query;
  });
  return { from, inserts };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: db.from } }));

import { EXAMPLE_GARAGE } from "@/lib/garage";
import { garageActions, getGarage, getGarageSession, setGarageUser } from "@/lib/garage-store";

const newCar = {
  make: "Opel",
  model: "Astra",
  year: 2010,
  plate: "K55-J-101",
  fuel: "petrol" as const,
  startMileage: 200000,
  registrationExpires: "",
};

async function signIn(userId: string) {
  setGarageUser(userId);
  await vi.waitFor(() => expect(getGarageSession().loading).toBe(false));
}

describe("guest demo and account data stay separate", () => {
  beforeEach(() => {
    setGarageUser(null);
    db.from.mockClear();
    db.inserts.length = 0;
  });

  it("keeps a guest's entries in this browser and sends nothing to the database", async () => {
    await garageActions.addVehicle(newCar);

    expect(db.from).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(GUEST_KEY)).toContain("K55-J-101");
  });

  it("shows a signed-in user only their own rows, without any demo data", async () => {
    await signIn("user-1");

    expect(getGarage().example).toBe(false);
    expect(getGarage().vehicles.map((v) => v.plate)).toEqual(["T11-M-222"]);
    expect(db.inserts).toEqual([]);
  });

  it("saves a signed-in user's entries under their id and leaves the demo untouched", async () => {
    const before = window.localStorage.getItem(GUEST_KEY);
    await signIn("user-1");

    await garageActions.addMileage({ vehicleId: "db-car", date: "2026-12-20", km: 91000 });
    garageActions.loadExamples();

    expect(db.inserts).toEqual([
      {
        table: "mileage_logs",
        row: { user_id: "user-1", vehicle_id: "db-car", date: "2026-12-20", km: 91000 },
      },
    ]);
    expect(getGarage().vehicles).toHaveLength(1);
    expect(window.localStorage.getItem(GUEST_KEY)).toBe(before);

    setGarageUser(null);
    expect(getGarage().vehicles.some((v) => v.plate === "T11-M-222")).toBe(false);
    expect(getGarage().vehicles.length).toBeGreaterThanOrEqual(EXAMPLE_GARAGE.vehicles.length);
  });
});
