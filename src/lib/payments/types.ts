export type ProviderStatus = "SUCCESS" | "FAILED" | "CANCELLED";

export interface PaymentProvider {
  readonly name: string; // stored in transactions.payment_provider
  readonly isSimulated: boolean;
  // Start a payment. Returns where to send the payer.
  initialize(input: { reference: string; amountKobo: number; email: string }): Promise<{ redirectPath: string }>;
  // Ask the provider (server to server) what really happened. Never trust the browser.
  verify(input: { reference: string; expectedAmountKobo: number; simulatedOutcome?: ProviderStatus }): Promise<{
    status: ProviderStatus;
    amountKobo: number;
    providerRef: string | null;
  }>;
}
