// All money is stored and calculated as integer kobo on the server.
// These helpers are for display and input parsing only.

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatNaira(kobo: number | bigint): string {
  return naira.format(Number(kobo) / 100);
}

export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

export function percentComplete(raisedKobo: number | bigint, targetKobo: number | bigint): number {
  const target = Number(targetKobo);
  if (target <= 0) return 0;
  return Math.min(100, Math.floor((Number(raisedKobo) / target) * 100));
}
