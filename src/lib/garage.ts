// Garage data model and the rules computed from it. Pure: no browser APIs here.

export const FUELS = ["petrol", "diesel", "lpg", "hybrid", "electric"] as const;
export type Fuel = (typeof FUELS)[number];

export const CATEGORIES = [
  "service",
  "repair",
  "tires",
  "registration",
  "insurance",
  "fuel",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  fuel: Fuel;
  /** Odometer reading in km when the vehicle was added. */
  startMileage: number;
  /** yyyy-mm-dd, or "" when unknown. */
  registrationExpires: string;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  /** yyyy-mm-dd */
  date: string;
  category: Category;
  description: string;
  /** Odometer reading in km at the time, when known. */
  mileage: number | null;
  /** Cost in KM (BAM). */
  cost: number;
  workshop: string;
}

export interface MileageEntry {
  id: string;
  vehicleId: string;
  /** yyyy-mm-dd */
  date: string;
  km: number;
}

export interface Garage {
  vehicles: Vehicle[];
  records: ServiceRecord[];
  mileage: MileageEntry[];
  /** True while the garage still holds the example data. */
  example: boolean;
}

export const EMPTY_GARAGE: Garage = { vehicles: [], records: [], mileage: [], example: false };

/** Days before registration expiry at which a vehicle counts as "due soon". */
export const REGISTRATION_SOON_DAYS = 30;

/** The highest odometer reading known for a vehicle. */
export function currentMileage(garage: Garage, vehicleId: string): number {
  const vehicle = garage.vehicles.find((v) => v.id === vehicleId);
  let max = vehicle?.startMileage ?? 0;
  for (const r of garage.records) {
    if (r.vehicleId === vehicleId && r.mileage !== null && r.mileage > max) max = r.mileage;
  }
  for (const m of garage.mileage) {
    if (m.vehicleId === vehicleId && m.km > max) max = m.km;
  }
  return max;
}

export function totalCost(records: ServiceRecord[]): number {
  return records.reduce((sum, r) => sum + r.cost, 0);
}

export function costByCategory(records: ServiceRecord[]): Record<Category, number> {
  const out: Record<Category, number> = {
    service: 0,
    repair: 0,
    tires: 0,
    registration: 0,
    insurance: 0,
    fuel: 0,
    other: 0,
  };
  for (const r of records) out[r.category] += r.cost;
  return out;
}

/** Twelve totals, January first, for records dated in the given year. */
export function monthlyCosts(records: ServiceRecord[], year: number): number[] {
  const out = Array.from({ length: 12 }, () => 0);
  for (const r of records) {
    const [y, m] = r.date.split("-");
    const month = Number(m) - 1;
    if (Number(y) === year && month >= 0 && month < 12) {
      out[month] = (out[month] ?? 0) + r.cost;
    }
  }
  return out;
}

function toUtcDay(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) / 86_400_000;
}

/** Whole days from today to the date; negative when the date has passed. */
export function daysUntil(dateIso: string, todayIso: string): number {
  return Math.round(toUtcDay(dateIso) - toUtcDay(todayIso));
}

export type RegistrationStatus = "expired" | "soon" | "ok";

export function registrationStatus(days: number): RegistrationStatus {
  if (days < 0) return "expired";
  if (days <= REGISTRATION_SOON_DAYS) return "soon";
  return "ok";
}

export function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

/** Example data shown until the user starts their own garage. */
export const EXAMPLE_GARAGE: Garage = {
  example: true,
  vehicles: [
    {
      id: "ex-golf",
      make: "Volkswagen",
      model: "Golf 7 2.0 TDI",
      year: 2015,
      plate: "E21-K-907",
      fuel: "diesel",
      startMileage: 168400,
      registrationExpires: "2027-01-09",
    },
    {
      id: "ex-clio",
      make: "Renault",
      model: "Clio 1.2",
      year: 2012,
      plate: "J08-A-633",
      fuel: "petrol",
      startMileage: 142000,
      registrationExpires: "2027-06-14",
    },
  ],
  records: [
    { id: "ex-r1", vehicleId: "ex-golf", date: "2026-01-08", category: "insurance", description: "Obavezno osiguranje", mileage: null, cost: 248, workshop: "" },
    { id: "ex-r2", vehicleId: "ex-golf", date: "2026-01-09", category: "registration", description: "Registracija i tehnički pregled", mileage: 170300, cost: 412.5, workshop: "" },
    { id: "ex-r3", vehicleId: "ex-golf", date: "2026-02-11", category: "service", description: "Mali servis: ulje i filteri", mileage: 171200, cost: 185, workshop: "Autoservis Centar" },
    { id: "ex-r4", vehicleId: "ex-golf", date: "2026-04-03", category: "tires", description: "Ljetne gume, 4 komada", mileage: 173050, cost: 520, workshop: "Vulkanizer Most" },
    { id: "ex-r5", vehicleId: "ex-golf", date: "2026-08-22", category: "repair", description: "Prednji kočioni diskovi i pločice", mileage: 178900, cost: 340, workshop: "Autoservis Centar" },
    { id: "ex-r6", vehicleId: "ex-golf", date: "2026-11-14", category: "service", description: "Veliki servis: zupčasti remen i pumpa vode", mileage: 182300, cost: 890, workshop: "Autoservis Centar" },
    { id: "ex-r7", vehicleId: "ex-clio", date: "2026-03-20", category: "service", description: "Mali servis", mileage: 147100, cost: 150, workshop: "Servis Ilidža" },
    { id: "ex-r8", vehicleId: "ex-clio", date: "2026-06-13", category: "insurance", description: "Obavezno osiguranje", mileage: null, cost: 215, workshop: "" },
    { id: "ex-r9", vehicleId: "ex-clio", date: "2026-06-14", category: "registration", description: "Registracija i tehnički pregled", mileage: 149800, cost: 365, workshop: "" },
    { id: "ex-r10", vehicleId: "ex-clio", date: "2026-10-05", category: "repair", description: "Zamjena akumulatora", mileage: 152400, cost: 175, workshop: "Servis Ilidža" },
    { id: "ex-r11", vehicleId: "ex-clio", date: "2026-11-28", category: "tires", description: "Montaža zimskih guma", mileage: 153900, cost: 40, workshop: "Vulkanizer Most" },
  ],
  mileage: [
    { id: "ex-m1", vehicleId: "ex-golf", date: "2026-12-01", km: 183150 },
    { id: "ex-m2", vehicleId: "ex-clio", date: "2026-12-10", km: 154600 },
  ],
};
