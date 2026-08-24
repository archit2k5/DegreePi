import mongoose from 'mongoose';

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    anonId: {
      type: String,
      default: null,
      trim: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    contentType: {
      type: String,
      enum: ['note', 'lecture'],
      required: [true, 'Content type is required'],
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Content ID is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['started', 'in_progress', 'completed'],
      default: 'started',
    },
    progressPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound indexes with partial filter expressions so null values don't collide
userActivitySchema.index(
  { userId: 1, contentId: 1 },
  {
    unique: true,
    partialFilterExpression: { userId: { $type: 'objectId' } },
  }
);

userActivitySchema.index(
  { anonId: 1, contentId: 1 },
  {
    unique: true,
    partialFilterExpression: { anonId: { $type: 'string' } },
  }
);

userActivitySchema.index({ collegeId: 1, lastAccessedAt: -1 });

export const UserActivity = mongoose.model('UserActivity', userActivitySchema);
