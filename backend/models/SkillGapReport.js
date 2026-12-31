import mongoose from 'mongoose';

const skillComparisonSchema = new mongoose.Schema(
  {
    skill: String,
    current: Number,
    required: Number,
    delta: Number,
  },
  { _id: false }
);

const roadmapMilestoneSchema = new mongoose.Schema(
  {
    id: String,
    week: String,
    title: String,
    skill: String,
    effort: String,
    completed: { type: Boolean, default: false },
    outcome: String,
  },
  { _id: false }
);

const skillGapReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole: { type: String, required: true, trim: true },
    readinessScore: { type: Number, min: 0, max: 100, required: true },
    salaryBand: { type: String, trim: true, default: '' },
    demandGrowth: { type: String, trim: true, default: '' },
    skillsComparison: { type: [skillComparisonSchema], default: [] },
    roadmap: { type: [roadmapMilestoneSchema], default: [] },
    aiMode: { type: String, enum: ['live', 'demo_fallback'], default: 'demo_fallback' },
  },
  { timestamps: true }
);

export const SkillGapReport = mongoose.model('SkillGapReport', skillGapReportSchema);
