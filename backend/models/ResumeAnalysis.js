import mongoose from 'mongoose';

const extractedSkillSchema = new mongoose.Schema(
  {
    name: String,
    category: String,
    confidence: Number,
    verified: Boolean,
  },
  { _id: false }
);

const recommendationSchema = new mongoose.Schema(
  {
    id: String,
    severity: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    section: String,
    issue: String,
    original: String,
    improved: String,
    impactGain: String,
  },
  { _id: false }
);

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, required: true, trim: true },
    targetRole: { type: String, trim: true, default: 'Full-Stack AI Engineer' },
    overallScore: { type: Number, min: 0, max: 100, required: true },
    atsCompatibility: { type: Number, min: 0, max: 100, required: true },
    impactScore: { type: Number, min: 0, max: 100, required: true },
    skillDensity: { type: Number, min: 0, max: 100, required: true },
    clarityScore: { type: Number, min: 0, max: 100, required: true },
    percentile: { type: String, trim: true, default: '' },
    extractedTextPreview: { type: String, default: '' },
    extractedSkills: { type: [extractedSkillSchema], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
    aiMode: { type: String, enum: ['live', 'demo_fallback'], default: 'demo_fallback' },
  },
  { timestamps: true }
);

export const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
