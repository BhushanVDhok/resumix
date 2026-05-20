import mongoose, { Document, Schema } from "mongoose";

export interface IInterviewPrep extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId?: mongoose.Types.ObjectId | null;
  generatedQuestions: string[];
  answers: string[];
  feedback: string[];
  scores: number[];
  role?: string;
  score?: number;
  createdAt: Date;
  updatedAt: Date;
}

const InterviewPrepSchema = new Schema<IInterviewPrep>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", default: null },
    generatedQuestions: [{ type: String }],
    answers: [{ type: String }],
    feedback: [{ type: String }],
    scores: [{ type: Number }],
    role: { type: String },
    score: { type: Number, default: 0 },
  },
  { timestamps: true }
);

InterviewPrepSchema.index({ userId: 1, createdAt: -1 });

const InterviewPrep = mongoose.model<IInterviewPrep>(
  "InterviewPrep",
  InterviewPrepSchema
);
export default InterviewPrep;
