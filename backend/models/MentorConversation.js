import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    aiMode: { type: String, enum: ['live', 'demo_fallback', 'user_input'], default: 'user_input' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const mentorConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    personaId: {
      type: String,
      enum: ['architect', 'interviewer', 'recruiter'],
      default: 'architect',
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
);

export const MentorConversation = mongoose.model('MentorConversation', mentorConversationSchema);
