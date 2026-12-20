/** Print units for image sizes. Pixels relate to physical size through DPI (dots per inch). */
export type Unit = "px" | "cm" | "mm" | "in";

export const UNITS: { key: Unit; label: string }[] = [
  { key: "px", label: "px" },
  { key: "cm", label: "cm" },
  { key: "mm", label: "mm" },
  { key: "in", label: "inch" },
];

const PER_INCH: Record<Exclude<Unit, "px">, number> = { cm: 2.54, mm: 25.4, in: 1 };
const DECIMALS: Record<Unit, number> = { px: 0, cm: 2, mm: 1, in: 2 };

/** Converts a value in `unit` to whole pixels at `dpi`. */
export function toPx(value: number, unit: Unit, dpi: number): number {
  if (unit === "px") return Math.round(value);
  return Math.max(1, Math.round((value / PER_INCH[unit]) * dpi));
}

/** Converts pixels to `unit` at `dpi`. */
export function fromPx(px: number, unit: Unit, dpi: number): number {
  if (unit === "px") return px;
  return (px / dpi) * PER_INCH[unit];
}

/** Display string without trailing zeros, e.g. 3.5 (cm), 45 (mm), 413 (px). */
export function formatUnit(value: number, unit: Unit): string {
  return String(Number(value.toFixed(DECIMALS[unit])));
}

export function inputStep(unit: Unit): number {
  return unit === "px" ? 1 : unit === "mm" ? 0.5 : 0.01;
}
