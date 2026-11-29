import mongoose from 'mongoose';

const bilingualTextSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    ta: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const topicSchema = new mongoose.Schema(
  {
    topicId: { type: String, required: true, trim: true },
    title: { type: bilingualTextSchema, required: true },
  },
  { _id: false }
);

const syllabusSchema = new mongoose.Schema(
  {
    examGroup: {
      type: String,
      enum: ['Group 1', 'Group 2', 'Group 4'],
      required: true,
      index: true,
    },
    subject: {
      type: bilingualTextSchema,
      required: true,
    },
    unitNumber: {
      type: Number,
      required: true,
    },
    unitTitle: {
      type: bilingualTextSchema,
      required: true,
    },
    topics: {
      type: [topicSchema],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

syllabusSchema.index({ examGroup: 1, unitNumber: 1 }, { unique: true });

const Syllabus = mongoose.model('Syllabus', syllabusSchema);

export default Syllabus;
