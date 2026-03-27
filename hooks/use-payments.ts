"use client";

import { useCallback, useState } from "react";
import { paymentService } from "@/services/payment.service";
import type {
  CapturePaymentIntentPayload,
  CreatePaymentIntentPayload,
  FailPaymentIntentPayload,
  PaymentIntentRecord,
} from "@/types/payment";

export function usePayments() {
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntentRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const createIntent = useCallback(async (payload: CreatePaymentIntentPayload) => {
    try {
      setError("");
      setIsLoading(true);
      const created = await paymentService.createIntent(payload);
      setPaymentIntent(created);
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create payment intent";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const captureIntent = useCallback(
    async (paymentIntentId: string, payload: CapturePaymentIntentPayload) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await paymentService.captureIntent(paymentIntentId, payload);
        setPaymentIntent(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to capture payment intent";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const failIntent = useCallback(
    async (paymentIntentId: string, payload: FailPaymentIntentPayload = {}) => {
      try {
        setError("");
        setIsLoading(true);
        const updated = await paymentService.failIntent(paymentIntentId, payload);
        setPaymentIntent(updated);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to fail payment intent";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    paymentIntent,
    isLoading,
    error,
    clearError,
    createIntent,
    captureIntent,
    failIntent,
  };
}
