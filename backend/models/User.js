import mongoose from 'mongoose';

const verifiedSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: Number, min: 0, max: 100, default: 50 },
    target: { type: Number, min: 0, max: 100, default: 80 },
    verified: { type: Boolean, default: false },
    proof: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['student', 'company', 'university', 'admin'],
      default: 'student',
      index: true,
    },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UniversityInstitution',
      default: null,
      index: true,
    },
    isEmailVerified: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
    signInLocked: { type: Boolean, default: false },
    mfaEnabled: { type: Boolean, default: false },
    mfa: { type: mongoose.Schema.Types.Mixed, select: false },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    profile: {
      title: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, default: '' },
      university: { type: String, trim: true, default: '' },
      department: { type: String, trim: true, default: '' },
      companyName: { type: String, trim: true, default: '' },
      sector: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      targetRole: { type: String, trim: true, default: 'Full-Stack AI Engineer' },
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      readinessScore: { type: Number, min: 0, max: 100, default: 72 },
      verifiedSkills: { type: [verifiedSkillSchema], default: [] },
    },
    preferences: {
      opportunityAlerts: { type: Boolean, default: true },
      mentorDigest: { type: Boolean, default: true },
      publicProofProfile: { type: Boolean, default: true },
      shareWithUniversities: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.mfa;
  delete obj.sessionVersion;
  delete obj.emailVerificationTokenHash;
  delete obj.emailVerificationExpires;
  delete obj.passwordResetTokenHash;
  delete obj.passwordResetExpires;
  return obj;
};

export const User = mongoose.model('User', userSchema);
