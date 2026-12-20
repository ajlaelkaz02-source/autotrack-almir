import { describe, expect, it } from "vitest";
import { formatDate, formatKm, formatMoney, parseNumber } from "@/lib/format";
import {
  costByCategory,
  currentMileage,
  daysUntil,
  monthlyCosts,
  registrationStatus,
  totalCost,
  type Garage,
  type ServiceRecord,
} from "@/lib/garage";

const record = (over: Partial<ServiceRecord>): ServiceRecord => ({
  id: "r",
  vehicleId: "v1",
  date: "2026-05-10",
  category: "service",
  description: "x",
  mileage: null,
  cost: 0,
  workshop: "",
  ...over,
});

const garage: Garage = {
  example: false,
  vehicles: [
    { id: "v1", make: "VW", model: "Golf", year: 2015, plate: "A", fuel: "diesel", startMileage: 100000, registrationExpires: "" },
  ],
  records: [
    record({ id: "a", mileage: 104000, cost: 100, date: "2026-01-15" }),
    record({ id: "b", category: "tires", cost: 50.5, date: "2026-01-20" }),
    record({ id: "c", category: "repair", cost: 200, date: "2025-12-31" }),
    record({ id: "d", vehicleId: "other", mileage: 999999, cost: 1 }),
  ],
  mileage: [{ id: "m", vehicleId: "v1", date: "2026-06-01", km: 106500 }],
};

describe("garage rules", () => {
  it("takes the highest known odometer reading of that vehicle as its mileage", () => {
    expect(currentMileage(garage, "v1")).toBe(106500);
    expect(currentMileage({ ...garage, mileage: [] }, "v1")).toBe(104000);
    expect(currentMileage({ ...garage, mileage: [], records: [] }, "v1")).toBe(100000);
  });

  it("adds up costs in total, per category and per month of one year", () => {
    const mine = garage.records.filter((r) => r.vehicleId === "v1");
    expect(totalCost(mine)).toBe(350.5);
    expect(costByCategory(mine)).toMatchObject({ service: 100, tires: 50.5, repair: 200, fuel: 0 });
    const months = monthlyCosts(mine, 2026);
    expect(months[0]).toBe(150.5);
    expect(months.slice(1).every((m) => m === 0)).toBe(true);
  });

  it("flags registration as expired, due within 30 days, or fine", () => {
    expect(daysUntil("2027-01-09", "2026-12-20")).toBe(20);
    expect(registrationStatus(-1)).toBe("expired");
    expect(registrationStatus(0)).toBe("soon");
    expect(registrationStatus(30)).toBe("soon");
    expect(registrationStatus(31)).toBe("ok");
  });
});

describe("formatting", () => {
  it("writes amounts in KM and distances the Bosnian and the English way", () => {
    expect(formatMoney(1234.5, "bs")).toBe("1.234,50 KM");
    expect(formatMoney(1234.5, "en")).toBe("1,234.50 KM");
    expect(formatKm(183150, "bs")).toBe("183.150 km");
    expect(formatDate("2026-12-20", "bs")).toBe("20.12.2026.");
    expect(formatDate("2026-12-05", "en")).toBe("5 Dec 2026");
  });

  it("reads numbers typed with a comma or a dot", () => {
    expect(parseNumber("185,50")).toBe(185.5);
    expect(parseNumber("185.5")).toBe(185.5);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
});
