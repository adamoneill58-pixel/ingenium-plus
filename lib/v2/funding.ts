export interface FundingInputs {
  travel: number | null; accommodation: number | null; subsistence: number | null;
  confirmedSupport: number | null; directBooked: number | null; availableCash: number | null;
  ownPaid: number | null; dueBeforePayment: number | null;
}
/** Values are integer minor units, one chosen currency. No entitlement or grant decision. */
export function fundingEstimate(input: FundingInputs) {
  if (Object.values(input).some((n) => n === null)) return { status: "incomplete" as const };
  const i = input as Record<keyof FundingInputs, number>;
  if (Object.values(i).some((n) => !Number.isSafeInteger(n) || n < 0 || n > 100000000)) return { status: "invalid" as const, reason: "Enter non-negative amounts with at most two decimal places." };
  const total = i.travel + i.accommodation + i.subsistence;
  if (i.directBooked + i.availableCash > i.confirmedSupport) return { status: "invalid" as const, reason: "Direct bookings plus available support cash cannot exceed total confirmed support. They are parts of the same support." };
  if (i.directBooked + i.ownPaid > total || i.dueBeforePayment > total) return { status: "invalid" as const, reason: "Already covered costs and costs due before payment must fit within your total estimated costs." };
  return { status: "calculated" as const, total,
    shortfall: Math.max(0, total - i.confirmedSupport),
    upfrontGap: Math.max(0, i.dueBeforePayment - i.directBooked - i.ownPaid - i.availableCash),
    supportPending: i.confirmedSupport - i.directBooked - i.availableCash };
}
export function moneyInput(value: string) {
  if (!value.trim()) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return Number.NaN;
  return Math.round(Number(value) * 100);
}
