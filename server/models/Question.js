import mongoose from 'mongoose';

const bilingualTextSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    ta: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const optionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
      required: true,
    },
    text: {
      type: bilingualTextSchema,
      required: true,
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    examGroup: {
      type: String,
      enum: ['Group 1', 'Group 2', 'Group 4'],
      required: true,
    },
    subject: {
      type: bilingualTextSchema,
      required: true,
    },
    unitNumber: {
      type: Number,
      required: true,
    },
    topicId: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    questionText: {
      type: bilingualTextSchema,
      required: true,
    },
    options: {
      type: [optionSchema],
      required: true,
      validate: {
        validator(val) {
          if (!Array.isArray(val) || val.length !== 4) return false;
          const keys = new Set(val.map((opt) => opt.key));
          return keys.size === 4 && ['A', 'B', 'C', 'D'].every((k) => keys.has(k));
        },
        message: 'Question must have 4 distinct options with keys A, B, C, and D',
      },
    },
    correctOption: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
      required: true,
      validate: {
        validator(val) {
          return Array.isArray(this.options) && this.options.some((opt) => opt.key === val);
        },
        message: 'correctOption must match one of the option keys',
      },
    },
    explanation: {
      en: { type: String, trim: true, default: '' },
      ta: { type: String, trim: true, default: '' },
    },
    yearTag: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

questionSchema.index({ examGroup: 1, topicId: 1, difficulty: 1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;
