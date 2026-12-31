import mongoose from 'mongoose';

const rubricItemSchema = new mongoose.Schema(
  {
    metric: String,
    score: Number,
  },
  { _id: false }
);

const interviewEntrySchema = new mongoose.Schema(
  {
    question: String,
    questionType: String,
    difficulty: String,
    answer: String,
    overallScore: Number,
    rubric: [rubricItemSchema],
    strengths: String,
    improvement: String,
    sampleStrongAnswer: String,
    aiMode: { type: String, enum: ['live', 'demo_fallback'], default: 'demo_fallback' },
  },
  { _id: true }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole: { type: String, required: true, trim: true },
    interviewType: {
      type: String,
      enum: ['Mixed', 'Technical', 'System Design', 'Behavioral'],
      default: 'Mixed',
    },
    entries: { type: [interviewEntrySchema], default: [] },
    averageScore: { type: Number, min: 0, max: 100, default: 0 },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
  },
  { timestamps: true }
);

export const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
