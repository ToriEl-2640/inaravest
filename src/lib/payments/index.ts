import type { PaymentProvider } from "./types";
import { simulatedProvider } from "./simulated";

// To add Paystack or Flutterwave: implement PaymentProvider in payments/paystack.ts
// (initialize via their API, verify via GET /transaction/verify/:reference using the
// server-only secret key), register it below, then set PAYMENT_PROVIDER.
// Also add a signed webhook route that calls settleContribution().
export function getPaymentProvider(): PaymentProvider {
  const configured = process.env.PAYMENT_PROVIDER ?? "simulated";
  if (configured === "simulated") return simulatedProvider;
  throw new Error(`Payment provider "${configured}" is not implemented yet.`);
}

export { simulatedProvider };
export type { PaymentProvider, ProviderStatus } from "./types";
