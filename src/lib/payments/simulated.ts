import { randomUUID } from "crypto";
import type { PaymentProvider } from "./types";

// TEST MODE ONLY. No money moves. The "outcome" is chosen by the tester on /pay/[reference].
export const simulatedProvider: PaymentProvider = {
  name: "simulated",
  isSimulated: true,
  async initialize({ reference }) {
    return { redirectPath: `/pay/${reference}` };
  },
  async verify({ expectedAmountKobo, simulatedOutcome }) {
    return {
      status: simulatedOutcome ?? "CANCELLED",
      amountKobo: expectedAmountKobo,
      providerRef: `SIM-${randomUUID()}`,
    };
  },
};
