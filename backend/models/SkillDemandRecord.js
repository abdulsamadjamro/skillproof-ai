import mongoose from 'mongoose';

const skillDemandRecordSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['aiSystems', 'fullStack', 'cloudSec', 'dataEng'],
      required: true,
      index: true,
    },
    region: {
      type: String,
      enum: ['North America', 'Europe & UK', 'Global Remote'],
      default: 'North America',
      index: true,
    },
    sector: { type: String, default: 'All Tech', index: true },
    quarter: { type: String, required: true, trim: true },
    demandIndex: { type: Number, required: true },
    yoyGrowth: { type: Number, required: true },
    openingsCount: { type: Number, default: 0 },
    avgPremium: { type: String, default: '+15%' },
    dataSource: {
      type: String,
      enum: ['seeded_demo', 'verified_research'],
      default: 'seeded_demo',
      required: true,
    },
    isSeededDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SkillDemandRecord = mongoose.model('SkillDemandRecord', skillDemandRecordSchema);
