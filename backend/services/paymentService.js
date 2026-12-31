import crypto from 'crypto';
import { ENV } from '../config/env.js';
import { SUBSCRIPTION_PLANS, AI_CREDIT_PACKAGES } from '../config/plans.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';
import { Subscription } from '../models/Subscription.js';

export class PaymentConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PaymentConfigError';
    this.statusCode = 503;
  }
}

export function getPaymentGatewayStatus() {
  const hasSafepayKeys = Boolean(ENV.safepayApiKey && ENV.safepaySecretKey);
  const operational = false; // Phase 1: no settlement provider has been independently verified.
  return {
    selectedProvider: 'safepay',
    environment: ENV.safepayEnvironment,
    enabledFlag: ENV.paymentGatewayEnabled,
    credentialsConfigured: hasSafepayKeys,
    webhookSecretConfigured: Boolean(ENV.safepayWebhookSecret),
    operational,
    message: operational
      ? `Safepay (${ENV.safepayEnvironment}) is configured and active.`
      : 'Real payment collection is disabled in this development release. Merchant configuration does not enable checkout.',
  };
}

export function verifySafepaySignature(payloadString, signatureHeader, secret = ENV.safepayWebhookSecret) {
  if (!secret || !signatureHeader || !payloadString) return false;
  const expected = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  const provided = String(signatureHeader).trim();
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));
}

export async function createCheckoutOrder({ user, planId = null, packageId = null, billingCycle = 'monthly' }) {
  const gateway = getPaymentGatewayStatus();
  if (!gateway.operational) {
    throw new PaymentConfigError(
      'Payment gateway is not configured. Add SAFEPAY_API_KEY, SAFEPAY_SECRET_KEY, and set PAYMENT_GATEWAY_ENABLED=true in backend/.env.'
    );
  }

  let amountPkr = 0;
  let resolvedCycle = billingCycle;
  if (planId) {
    const plan = SUBSCRIPTION_PLANS[planId];
    if (!plan) throw new Error('Invalid planId.');
    if (plan.billingType === 'custom_annual_contract') {
      throw new Error('University annual contracts require direct institutional onboarding.');
    }
    amountPkr =
      billingCycle === 'annual' && plan.priceAnnualPkr !== null
        ? plan.priceAnnualPkr
        : plan.priceMonthlyPkr || 0;
  } else if (packageId) {
    const pack = AI_CREDIT_PACKAGES.find((p) => p.id === packageId);
    if (!pack) throw new Error('Invalid AI credit packageId.');
    amountPkr = pack.pricePkr;
    resolvedCycle = 'one_time';
  } else {
    throw new Error('Either planId or packageId is required.');
  }

  const transactionId = `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const baseUrl =
    ENV.safepayEnvironment === 'production'
      ? 'https://api.getsafepay.com'
      : 'https://sandbox.api.getsafepay.com';

  // Safepay Order Initialization API
  const initRes = await fetch(`${baseUrl}/order/v1/init`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-SFPY-MERCHANT-SECRET': ENV.safepaySecretKey,
    },
    body: JSON.stringify({
      client: ENV.safepayApiKey,
      amount: amountPkr,
      currency: 'PKR',
      environment: ENV.safepayEnvironment,
    }),
  });

  const initData = await initRes.json().catch(() => ({}));
  if (!initRes.ok || !initData?.data?.token) {
    throw new PaymentConfigError('Safepay checkout session initialization failed. Verify sandbox keys.');
  }

  const tracker = initData.data.token;
  const checkoutHost =
    ENV.safepayEnvironment === 'production'
      ? 'https://getsafepay.com/checkout/pay'
      : 'https://sandbox.api.getsafepay.com/checkout/pay';
  const checkoutUrl = `${checkoutHost}?env=${ENV.safepayEnvironment}&beacon=${encodeURIComponent(
    tracker
  )}&order_id=${encodeURIComponent(transactionId)}&source=custom`;

  const tx = await PaymentTransaction.create({
    transactionId,
    provider: 'safepay',
    providerSessionId: tracker,
    userId: user._id,
    planId,
    packageId,
    billingCycle: resolvedCycle,
    amountPkr,
    currency: 'PKR',
    status: 'created',
  });

  return { transaction: tx, checkoutUrl };
}

export async function processVerifiedPaymentCallback({
  transactionId,
  eventId,
  status,
  providerReference = '',
  failureReason = '',
}) {
  const tx = await PaymentTransaction.findOne({ transactionId });
  if (!tx) {
    return { notFound: true };
  }

  // Idempotency guard: prevent duplicate webhook processing or double activation
  if (eventId && tx.webhookEventIds.includes(eventId)) {
    return { duplicate: true, transaction: tx };
  }
  if (tx.status === 'paid') {
    return { duplicate: true, transaction: tx };
  }

  if (eventId) tx.webhookEventIds.push(eventId);
  if (providerReference) tx.providerReference = providerReference;

  if (status === 'failed' || status === 'cancelled') {
    tx.status = status;
    tx.failureReason = failureReason || `Payment ${status} by provider.`;
    await tx.save();
    return { duplicate: false, activated: false, transaction: tx };
  }

  if (status !== 'paid') {
    return { invalidStatus: true };
  }

  const now = new Date();
  const durationDays = tx.billingCycle === 'annual' ? 365 : 30;
  const expiresAt = tx.planId ? new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000) : null;

  tx.status = 'paid';
  tx.paidAt = now;
  tx.expiresAt = expiresAt;
  await tx.save();

  // Activate subscription or grant AI credits atomically without duplicate activation
  let sub = await Subscription.findOne({ userId: tx.userId });
  if (!sub) {
    sub = new Subscription({ userId: tx.userId });
  }

  if (sub.processedTransactionIds.includes(tx.transactionId)) {
    return { duplicate: true, transaction: tx };
  }
  sub.processedTransactionIds.push(tx.transactionId);

  if (tx.planId) {
    const plan = SUBSCRIPTION_PLANS[tx.planId];
    sub.planId = tx.planId;
    sub.billingCycle = tx.billingCycle;
    sub.pricePkr = tx.amountPkr;
    sub.status = 'active';
    sub.activatedAt = now;
    sub.expiresAt = expiresAt;
    sub.paymentGatewayConfigured = true;
    sub.paymentProvider = tx.provider;
    sub.aiCreditsBalance += plan?.monthlyAiCredits || 0;
  } else if (tx.packageId) {
    const pack = AI_CREDIT_PACKAGES.find((p) => p.id === tx.packageId);
    sub.aiCreditsBalance += pack?.credits || 0;
  }

  sub.billingHistory.unshift({
    referenceId: tx.transactionId,
    description: tx.planId
      ? `${SUBSCRIPTION_PLANS[tx.planId]?.name || tx.planId} (${tx.billingCycle})`
      : `${AI_CREDIT_PACKAGES.find((p) => p.id === tx.packageId)?.name || tx.packageId}`,
    amountPkr: tx.amountPkr,
    currency: tx.currency,
    status: 'recorded_contract',
    provider: tx.provider,
    recordedAt: now,
  });

  await sub.save();
  return { duplicate: false, activated: true, transaction: tx, subscription: sub };
}
