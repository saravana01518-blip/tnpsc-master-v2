import { Readable } from 'stream';
import csv from 'csv-parser';

const VALID_GROUPS = new Set(['Group 1', 'Group 2', 'Group 4']);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_OPTIONS = new Set(['A', 'B', 'C', 'D']);

const REQUIRED_FIELDS = [
  'examGroup',
  'subject_en',
  'subject_ta',
  'unitNumber',
  'topicId',
  'question_en',
  'question_ta',
  'optionA_en',
  'optionA_ta',
  'optionB_en',
  'optionB_ta',
  'optionC_en',
  'optionC_ta',
  'optionD_en',
  'optionD_ta',
  'correctOption',
  'explanation_en',
  'explanation_ta',
];

function validateRow(row, rowNumber) {
  for (const field of REQUIRED_FIELDS) {
    if (!row[field] || !String(row[field]).trim()) {
      return { error: `Row ${rowNumber}: missing required field "${field}"` };
    }
  }

  const examGroup = String(row.examGroup).trim();
  if (!VALID_GROUPS.has(examGroup)) {
    return { error: `Row ${rowNumber}: invalid examGroup "${examGroup}"` };
  }

  const unitNumber = Number(row.unitNumber);
  if (!Number.isInteger(unitNumber) || unitNumber < 1) {
    return { error: `Row ${rowNumber}: invalid unitNumber "${row.unitNumber}"` };
  }

  const difficulty = row.difficulty ? String(row.difficulty).trim().toLowerCase() : 'medium';
  if (!VALID_DIFFICULTIES.has(difficulty)) {
    return { error: `Row ${rowNumber}: invalid difficulty "${row.difficulty}"` };
  }

  const correctOption = String(row.correctOption).trim().toUpperCase();
  if (!VALID_OPTIONS.has(correctOption)) {
    return { error: `Row ${rowNumber}: invalid correctOption "${row.correctOption}"` };
  }

  const yearTag =
    row.yearTag && String(row.yearTag).trim() !== ''
      ? String(row.yearTag).trim()
      : null;

  return {
    doc: {
      examGroup,
      subject: {
        en: String(row.subject_en).trim(),
        ta: String(row.subject_ta).trim(),
      },
      unitNumber,
      topicId: String(row.topicId).trim(),
      difficulty,
      questionText: {
        en: String(row.question_en).trim(),
        ta: String(row.question_ta).trim(),
      },
      options: [
        { key: 'A', text: { en: String(row.optionA_en).trim(), ta: String(row.optionA_ta).trim() } },
        { key: 'B', text: { en: String(row.optionB_en).trim(), ta: String(row.optionB_ta).trim() } },
        { key: 'C', text: { en: String(row.optionC_en).trim(), ta: String(row.optionC_ta).trim() } },
        { key: 'D', text: { en: String(row.optionD_en).trim(), ta: String(row.optionD_ta).trim() } },
      ],
      correctOption,
      explanation: {
        en: String(row.explanation_en).trim(),
        ta: String(row.explanation_ta).trim(),
      },
      yearTag,
    },
  };
}

export function parseQuestionsCsv(buffer) {
  return new Promise((resolve, reject) => {
    const validDocs = [];
    const errors = [];
    let rowNumber = 1;

    Readable.from(buffer)
      .pipe(csv())
      .on('data', (row) => {
        rowNumber += 1;
        const result = validateRow(row, rowNumber);
        if (result.error) {
          errors.push(result.error);
        } else {
          validDocs.push(result.doc);
        }
      })
      .on('end', () => resolve({ validDocs, errors }))
      .on('error', (err) => reject(err));
  });
}
