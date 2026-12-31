import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    readiness: { type: Number, min: 0, max: 100, default: 75 },
    verifiedRate: { type: Number, min: 0, max: 100, default: 70 },
    placedRate: { type: Number, min: 0, max: 100, default: 75 },
    studentsCount: { type: Number, min: 0, default: 0 },
  },
  { _id: false }
);

const universityInstitutionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true, lowercase: true, unique: true },
    location: { type: String, trim: true, default: '' },
    adminUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    licenseStatus: {
      type: String,
      enum: ['active', 'trial', 'pending_contract', 'expired'],
      default: 'active',
    },
    contractTier: {
      type: String,
      enum: ['institutional_standard', 'institutional_enterprise'],
      default: 'institutional_enterprise',
    },
    contractStart: { type: Date, default: Date.now },
    contractEnd: { type: Date },
    seatLimit: { type: Number, default: 2000 },
    departments: { type: [departmentSchema], default: [] },
    authorizedCompanies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    settings: {
      allowEmployerDiscovery: { type: Boolean, default: true },
      ssoEnabled: { type: Boolean, default: false },
      accreditationExportFormat: { type: String, enum: ['csv', 'json'], default: 'csv' },
    },
  },
  { timestamps: true }
);

export const UniversityInstitution = mongoose.model(
  'UniversityInstitution',
  universityInstitutionSchema
);
