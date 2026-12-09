import crypto from 'crypto';
import { env } from '../config/env';

export const razorpayGateway = {
  isSimulated: !env.razorpayKeyId,
  providerName: env.razorpayKeyId ? 'RAZORPAY_LIVE_TEST' : 'BUILDCORE_PAYMENT_SIMULATOR',

  createOrder(invoiceNumber: string, amountInr: number) {
    const orderId = `order_bc_${crypto.randomBytes(6).toString('hex')}`;
    return {
      provider: this.providerName,
      providerOrderId: orderId,
      receipt: invoiceNumber,
      amountInr,
      isSimulated: this.isSimulated,
    };
  },

  signPayload(orderId: string, paymentId: string): string {
    return crypto.createHmac('sha256', env.razorpayKeySecret).update(`${orderId}|${paymentId}`).digest('hex');
  },

  verifySignature(orderId: string, paymentId: string, providedSignature: string, simulateFailure = false): boolean {
    if (simulateFailure) return false;
    const expected = this.signPayload(orderId, paymentId);
    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(providedSignature));
    } catch {
      return false;
    }
  },
};
