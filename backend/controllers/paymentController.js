import { PaymentTransaction } from '../models/PaymentTransaction.js';
import {
  getPaymentGatewayStatus,
  verifySafepaySignature,
  processVerifiedPaymentCallback,
} from '../services/paymentService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export function getGatewayStatus(_req, res) {
  return sendSuccess(res, 200, getPaymentGatewayStatus());
}

export async function initiateCheckout(_req, res) {
  return sendError(res, 503, 'Live checkout is not available in this development release.');
}

export async function handleSafepayWebhook(req, res, next) {
  try {
    const signature = req.headers['x-sfpy-signature'];
    const rawPayload = JSON.stringify(req.body || {});
    if (!verifySafepaySignature(rawPayload, signature)) {
      return sendError(res, 401, 'Invalid webhook signature.');
    }

    if (!getPaymentGatewayStatus().operational) return sendError(res, 503, 'Payment settlement is disabled in this release.');
    const { transactionId, eventId, status, providerReference, failureReason } = req.body;
    if (!transactionId || !status) {
      return sendError(res, 400, 'Missing transactionId or status in webhook payload.');
    }

    const outcome = await processVerifiedPaymentCallback({
      transactionId,
      eventId,
      status,
      providerReference,
      failureReason,
    });

    if (outcome.notFound) return sendError(res, 404, 'Transaction not found.');
    if (outcome.invalidStatus) return sendError(res, 400, 'Unsupported payment status.');

    return sendSuccess(
      res,
      200,
      {
        duplicate: Boolean(outcome.duplicate),
        activated: Boolean(outcome.activated),
        transactionStatus: outcome.transaction.status,
      },
      outcome.duplicate ? 'Duplicate webhook ignored idempotently.' : 'Webhook processed.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function listMyTransactions(req, res, next) {
  try {
    const items = await PaymentTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return sendSuccess(res, 200, items);
  } catch (err) {
    return next(err);
  }
}
