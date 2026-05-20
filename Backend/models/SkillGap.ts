import mongoose, { Document, Schema } from "mongoose";

export interface IRecommendedLearning {
  skill: string;
  resources: string[];
}

export interface IPriorityItem {
  skill: string;
  level: "High" | "Medium" | "Low" | string;
}

export interface ISkillGap extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId?: mongoose.Types.ObjectId | null;
  targetRole: string;
  currentSkills: string[];
  missingSkills: string[];
  recommendedLearning: IRecommendedLearning[];
  projectIdeas: string[];
  priority: IPriorityItem[];
  createdAt: Date;
  updatedAt: Date;
}

const SkillGapSchema = new Schema<ISkillGap>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", default: null },
    targetRole: { type: String, required: true, trim: true },
    currentSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    recommendedLearning: [
      {
        skill: { type: String, required: true },
        resources: [{ type: String }],
      },
    ],
    projectIdeas: [{ type: String }],
    priority: [
      {
        skill: { type: String, required: true },
        level: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
      },
    ],
  },
  { timestamps: true }
);

SkillGapSchema.index({ userId: 1, createdAt: -1 });

const SkillGap = mongoose.model<ISkillGap>("SkillGap", SkillGapSchema);
export default SkillGap;
