import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyType: { type: String, trim: true, default: 'Technology Partner' },
    description: { type: String, required: true, trim: true },
    deliverables: { type: [String], default: [] },
    requiredSkills: { type: [String], required: true, default: [] },
    domain: { type: String, trim: true, default: 'AI Engineering', index: true },
    type: {
      type: String,
      enum: [
        'Industry Sprint',
        'Paid Internship',
        'Capstone Project',
        'Co-Op Fellowship',
        'Research Collaboration',
        'Full-time Job',
        'Part-time Job',
        'Freelance Project',
      ],
      default: 'Industry Sprint',
      index: true,
    },
    location: { type: String, trim: true, default: 'Remote' },
    duration: { type: String, trim: true, default: '10 Weeks' },
    stipend: { type: String, trim: true, default: 'Competitive' },
    level: { type: String, trim: true, default: 'Junior / Senior' },
    deadline: { type: String, trim: true, default: 'Rolling' },
    verifiedOnly: { type: Boolean, default: true },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UniversityInstitution',
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'paused', 'closed'],
      default: 'open',
      index: true,
    },
  },
  { timestamps: true }
);

opportunitySchema.index({ title: 'text', companyName: 'text', description: 'text', requiredSkills: 'text' });

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
