import mongoose from 'mongoose';

const billingRecordSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true },
    description: { type: String, required: true },
    amountPkr: { type: Number, required: true },
    currency: { type: String, default: 'PKR' },
    status: {
      type: String,
      enum: ['pending_payment_gateway', 'recorded_contract', 'free_tier'],
      default: 'pending_payment_gateway',
    },
    provider: { type: String, default: 'none' },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UniversityInstitution',
      default: null,
    },
    planId: {
      type: String,
      enum: ['student_free', 'student_pro', 'company_pro', 'university_annual'],
      default: 'student_free',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual', 'custom_annual_contract'],
      default: 'monthly',
    },
    pricePkr: { type: Number, default: 0 },
    currency: { type: String, default: 'PKR' },
    status: {
      type: String,
      enum: ['active', 'pending_payment_gateway', 'cancelled', 'trial'],
      default: 'active',
    },
    aiCreditsBalance: { type: Number, min: 0, default: 15 },
    aiCreditsUsedThisMonth: { type: Number, min: 0, default: 0 },
    usageThisMonth: {
      resumeAudits: { type: Number, default: 0 },
      mentorMessages: { type: Number, default: 0 },
      interviewSessions: { type: Number, default: 0 },
      skillGapReports: { type: Number, default: 0 },
      assessmentAiRequests: { type: Number, default: 0 },
      careerAiRequests: { type: Number, default: 0 },
      learningAiRequests: { type: Number, default: 0 },
      connectAiRequests: { type: Number, default: 0 },
      intelligenceRequests: { type: Number, default: 0 },
    },
    paymentGatewayConfigured: { type: Boolean, default: false },
    paymentProvider: { type: String, default: 'safepay' },
    activatedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    processedTransactionIds: { type: [String], default: [] },
    billingHistory: { type: [billingRecordSchema], default: [] },
  },
  { timestamps: true }
);

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
