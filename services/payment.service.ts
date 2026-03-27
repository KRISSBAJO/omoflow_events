import { apiRequest } from "@/lib/api-client";
import type {
  CapturePaymentIntentPayload,
  CreatePaymentIntentPayload,
  FailPaymentIntentPayload,
  PaymentIntentRecord,
} from "@/types/payment";

export const paymentService = {
  async createIntent(payload: CreatePaymentIntentPayload) {
    return apiRequest<PaymentIntentRecord>("/payments/intents", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async captureIntent(paymentIntentId: string, payload: CapturePaymentIntentPayload) {
    return apiRequest<PaymentIntentRecord>(
      `/payments/intents/${paymentIntentId}/capture`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },

  async failIntent(paymentIntentId: string, payload: FailPaymentIntentPayload = {}) {
    return apiRequest<PaymentIntentRecord>(
      `/payments/intents/${paymentIntentId}/fail`,
      {
        method: "POST",
        auth: true,
        body: JSON.stringify(payload),
      },
    );
  },
};
