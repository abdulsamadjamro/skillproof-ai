import { Subscription } from '../models/Subscription.js';
import { SUBSCRIPTION_PLANS, AI_CREDIT_PACKAGES } from '../config/plans.js';
import { ENV } from '../config/env.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function getPlansCatalog(_req, res) {
  return sendSuccess(res, 200, {
    plans: Object.values(SUBSCRIPTION_PLANS),
    aiCreditPackages: AI_CREDIT_PACKAGES,
    paymentGatewayStatus: {
      configured: ENV.paymentGatewayEnabled,
      provider: ENV.paymentProvider,
      operational: false,
      notice:
        'Payment gateway integration is configurable for a later deployment phase. No live card charges are processed.',
    },
  });
}

export async function getMySubscription(req, res, next) {
  try {
    let sub = await Subscription.findOne({ userId: req.user._id });
    if (!sub) {
      sub = await Subscription.create({
        userId: req.user._id,
        planId: 'student_free',
        pricePkr: 0,
        status: 'active',
        aiCreditsBalance: SUBSCRIPTION_PLANS.student_free.monthlyAiCredits,
      });
    }
    return sendSuccess(res, 200, {
      subscription: sub,
      planDefinition: SUBSCRIPTION_PLANS[sub.planId],
      paymentGatewayOperational: false,
    });
  } catch (err) {
    return next(err);
  }
}

export async function requestPlanChange(req, res, next) {
  try {
    const { planId, billingCycle = 'monthly' } = req.body;
    const plan = SUBSCRIPTION_PLANS[planId];
    if (!plan) return sendError(res, 400, 'Invalid subscription planId.');
    if (plan.audience !== req.user.role) return sendError(res, 403, 'This plan is not available for your account role.');
    if (!['monthly', 'annual'].includes(billingCycle)) return sendError(res, 400, 'Invalid billing cycle.');

    let sub = await Subscription.findOne({ userId: req.user._id });
    if (!sub) {
      sub = new Subscription({ userId: req.user._id });
    }

    const isPaid = (plan.priceMonthlyPkr || 0) > 0 || plan.billingType === 'custom_annual_contract';
    const pricePkr =
      billingCycle === 'annual' && plan.priceAnnualPkr !== null
        ? plan.priceAnnualPkr
        : plan.priceMonthlyPkr || 0;

    sub.planId = planId;
    sub.billingCycle =
      plan.billingType === 'custom_annual_contract' ? 'custom_annual_contract' : billingCycle;
    sub.pricePkr = pricePkr;
    sub.status = isPaid ? 'pending_payment_gateway' : 'active';
    sub.paymentGatewayConfigured = ENV.paymentGatewayEnabled;
    sub.paymentProvider = ENV.paymentProvider;

    // Re-selecting a free plan must not refill exhausted credits. Initial subscriptions already include their starting balance.

    sub.billingHistory.unshift({
      referenceId: `REF-${Date.now()}`,
      description: `${plan.name} (${sub.billingCycle})`,
      amountPkr: pricePkr,
      currency: 'PKR',
      status: isPaid ? 'pending_payment_gateway' : 'free_tier',
      provider: ENV.paymentProvider,
    });

    await sub.save();

    return sendSuccess(
      res,
      200,
      {
        subscription: sub,
        paymentGatewayOperational: false,
        notice: isPaid
          ? 'Plan intent recorded as pending_payment_gateway. Real payment gateway checkout is deferred until provider credentials are integrated.'
          : 'Free tier activated.',
      },
      'Subscription preference recorded.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function requestCreditPackage(req, res, next) {
  try {
    const { packageId } = req.body;
    const pack = AI_CREDIT_PACKAGES.find((p) => p.id === packageId);
    if (!pack) return sendError(res, 400, 'Invalid AI credit packageId.');

    let sub = await Subscription.findOne({ userId: req.user._id });
    if (!sub) {
      sub = new Subscription({ userId: req.user._id });
    }

    sub.billingHistory.unshift({
      referenceId: `CRD-${Date.now()}`,
      description: `${pack.name} (${pack.credits} AI Credits)`,
      amountPkr: pack.pricePkr,
      currency: 'PKR',
      status: ENV.paymentGatewayEnabled ? 'recorded_contract' : 'pending_payment_gateway',
      provider: ENV.paymentProvider,
    });
    await sub.save();

    return sendSuccess(
      res,
      200,
      {
        package: pack,
        subscription: sub,
        paymentGatewayOperational: false,
        notice:
          'Credit package order recorded as pending_payment_gateway. Credits are not granted until a configured payment gateway confirms settlement.',
      },
      'AI credit package request recorded.'
    );
  } catch (err) {
    return next(err);
  }
}
