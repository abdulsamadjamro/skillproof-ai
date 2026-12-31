import mongoose from 'mongoose';

const paymentTransactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    provider: {
      type: String,
      enum: ['safepay', 'payfast', 'paddle', 'none'],
      default: 'safepay',
    },
    providerSessionId: { type: String, default: '' },
    providerReference: { type: String, default: '' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planId: {
      type: String,
      enum: ['student_free', 'student_pro', 'company_pro', 'university_annual', null],
      default: null,
    },
    packageId: {
      type: String,
      enum: ['credits_50', 'credits_200', 'credits_500', null],
      default: null,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual', 'one_time', 'custom_annual_contract'],
      default: 'monthly',
    },
    amountPkr: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'PKR' },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed', 'cancelled'],
      default: 'created',
      index: true,
    },
    webhookEventIds: { type: [String], default: [] },
    failureReason: { type: String, default: '' },
    paidAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const PaymentTransaction = mongoose.model('PaymentTransaction', paymentTransactionSchema);
