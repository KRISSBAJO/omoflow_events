import type { JsonValue } from "@/types/event";

export type PaymentProvider = string & {};

export type PaymentIntentStatus =
  | "PENDING"
  | "CAPTURED"
  | "FAILED"
  | (string & {});

export type PaymentTransactionType = "CHARGE" | "REFUND" | (string & {});

export type PaymentTransactionStatus =
  | "SUCCEEDED"
  | "FAILED"
  | "PENDING"
  | (string & {});

export interface PaymentIntentRecord {
  id: string;
  bookingId: string;
  provider: PaymentProvider;
  idempotencyKey?: string | null;
  providerReference?: string | null;
  status: PaymentIntentStatus;
  amount: string | number;
  currency: string;
  checkoutUrl?: string | null;
  capturedAt?: string | null;
  rawResponse?: JsonValue | null;
  metadata?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentTransactionRecord {
  id: string;
  bookingId: string;
  paymentIntentId: string;
  provider: PaymentProvider;
  type: PaymentTransactionType;
  status: PaymentTransactionStatus;
  providerReference?: string | null;
  amount: string | number;
  currency: string;
  occurredAt?: string | null;
  processedAt?: string | null;
  rawPayload?: JsonValue | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePaymentIntentPayload {
  bookingId: string;
  provider: PaymentProvider;
  idempotencyKey?: string;
}

export interface CapturePaymentIntentPayload {
  providerReference: string;
  rawPayload?: JsonValue;
}

export interface FailPaymentIntentPayload {
  reason?: string;
}
