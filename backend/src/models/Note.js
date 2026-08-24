import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
      index: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'R2 file URL is required'],
      trim: true,
    },
    fileType: {
      type: String,
      default: 'application/pdf',
      trim: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Compound index on { collegeId: 1, courseId: 1 }
noteSchema.index({ collegeId: 1, courseId: 1 });

export const Note = mongoose.model('Note', noteSchema);
