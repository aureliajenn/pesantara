import { describe, expect, it } from "vitest";
import { greetingFor } from "./greeting";

describe("greetingFor", () => {
  it.each([
    ["2027-01-01T20:59:00Z", "Selamat malam"],
    ["2027-01-01T21:00:00Z", "Selamat pagi"],
    ["2027-01-02T04:00:00Z", "Selamat siang"],
    ["2027-01-02T08:00:00Z", "Selamat sore"],
    ["2027-01-02T11:00:00Z", "Selamat malam"],
  ])("memakai jam WIB untuk %s", (time, greeting) => {
    expect(greetingFor(new Date(time))).toBe(greeting);
  });
});
