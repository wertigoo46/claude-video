/** Unit conversion. The database always stores metric (kg, cm); the UI converts for display. */
export type UnitSystem = 'metric' | 'imperial';

const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;

export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const kgToLb = (kg: number) => kg / KG_PER_LB;

export function ftInToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * CM_PER_IN;
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalIn = Math.round(cm / CM_PER_IN);
  return { feet: Math.floor(totalIn / 12), inches: totalIn % 12 };
}

/** Rounds to one decimal place (the precision stored in the database). */
export const round1 = (n: number) => Math.round(n * 10) / 10;

export function formatWeight(kg: number, units: UnitSystem): string {
  return units === 'imperial' ? `${Math.round(kgToLb(kg))} lb` : `${round1(kg)} kg`;
}

export function formatHeight(cm: number, units: UnitSystem): string {
  if (units === 'metric') return `${Math.round(cm)} cm`;
  const { feet, inches } = cmToFtIn(cm);
  return `${feet}′ ${inches}″`;
}

/** Parses user input like "72.5" or "72,5". Returns null for anything that isn't a finite number. */
export function parseNumber(input: string): number | null {
  const s = input.trim().replace(',', '.');
  if (s === '' || !/^-?\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
