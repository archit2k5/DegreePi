import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'College slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    branding: {
      logoUrl: { type: String, default: '' },
      primaryColor: { type: String, default: '#3b82f6' },
      accentColor: { type: String, default: '#6366f1' },
      tagline: { type: String, default: 'Empowering students with open learning' },
      description: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const College = mongoose.model('College', collegeSchema);
