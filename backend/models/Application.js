import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UniversityInstitution',
      default: null,
    },
    resumeLink: { type: String, trim: true, default: '' },
    coverNote: { type: String, trim: true, default: '' },
    matchScore: { type: Number, min: 0, max: 100, default: null },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Shortlisted', 'Interviewing', 'Offer', 'Selected', 'Rejected', 'Withdrawn'],
      default: 'Submitted',
      index: true,
    },
    matchBasis: {type:String,default:'legacy'},
    consentAt: Date,
    sharedSkills: {type:[String],default:[]},
    history: [{_id:false,action:String,note:String,at:Date,actor:{type:mongoose.Schema.Types.ObjectId,ref:'User'}}],
    interviews: [{date:Date,method:{type:String,enum:['video','phone','onsite']},details:{type:String,maxlength:800},status:{type:String,enum:['invited','accepted','declined','cancelled','completed'],default:'invited'},studentResponse:String,feedback:String,rubric:[{_id:false,label:String,score:Number}]}],
    nextStep: { type: String, trim: true, default: 'Awaiting partner review' },
  },
  { timestamps: true }
);

applicationSchema.index({ studentId: 1, opportunityId: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);
