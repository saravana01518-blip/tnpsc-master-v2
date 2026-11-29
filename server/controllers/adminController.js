import Question from '../models/Question.js';
import Syllabus from '../models/Syllabus.js';
import { parseQuestionsCsv } from '../utils/csvParser.js';

const DEFAULT_SYLLABUS_SEED = [
  {
    examGroup: 'Group 2',
    subject: { en: 'General Science', ta: 'பொது அறிவியல்' },
    unitNumber: 1,
    unitTitle: { en: 'General Science', ta: 'பொது அறிவியல்' },
    order: 1,
    topics: [
      {
        topicId: 'g2-sci-physics',
        title: {
          en: 'Nature of Universe, Mechanics & Properties of Matter',
          ta: 'பேரண்டத்தின் இயல்பு, இயக்கவியல் மற்றும் பருப்பொருளின் பண்புகள்',
        },
      },
      {
        topicId: 'g2-sci-biology',
        title: {
          en: 'Human Physiology, Health & Hygiene',
          ta: 'மனித உடலியல், நலம் மற்றும் சுகாதாரம்',
        },
      },
    ],
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'Indian Polity', ta: 'இந்திய ஆட்சியியல்' },
    unitNumber: 5,
    unitTitle: { en: 'Indian Polity', ta: 'இந்திய ஆட்சியியல்' },
    order: 2,
    topics: [
      {
        topicId: 'g2-pol-constitution',
        title: {
          en: 'Constitution of India, Preamble & Fundamental Rights',
          ta: 'இந்திய அரசியலமைப்பு, முகவுரை மற்றும் அடிப்படை உரிமைகள்',
        },
      },
      {
        topicId: 'g2-pol-parliament',
        title: {
          en: 'Union Executive, Parliament & Judiciary',
          ta: 'மத்திய நிர்வாகம், நாடாளுமன்றம் மற்றும் நீதித்துறை',
        },
      },
    ],
  },
  {
    examGroup: 'Group 2',
    subject: {
      en: 'History, Culture & Heritage of Tamil Nadu',
      ta: 'தமிழ்நாட்டின் வரலாறு, மரபு மற்றும் பண்பாடு',
    },
    unitNumber: 8,
    unitTitle: {
      en: 'History, Culture, Heritage & Socio-Political Movements in Tamil Nadu',
      ta: 'தமிழ்நாட்டின் வரலாறு, மரபு, பண்பாடு மற்றும் சமூக-அரசியல் இயக்கங்கள்',
    },
    order: 3,
    topics: [
      {
        topicId: 'g2-tn-sangam',
        title: {
          en: 'Sangam Literature & Thirukkural',
          ta: 'சங்க இலக்கியம் மற்றும் திருக்குறள்',
        },
      },
      {
        topicId: 'g2-tn-freedom',
        title: {
          en: 'Role of Tamil Nadu in Freedom Struggle',
          ta: 'விடுதலைப் போராட்டத்தில் தமிழ்நாட்டின் பங்கு',
        },
      },
    ],
  },
  {
    examGroup: 'Group 4',
    subject: { en: 'General Studies', ta: 'பொது அறிவு' },
    unitNumber: 1,
    unitTitle: { en: 'General Science & Geography', ta: 'பொது அறிவியல் மற்றும் புவியியல்' },
    order: 1,
    topics: [
      {
        topicId: 'g4-gs-science',
        title: {
          en: 'Everyday Science & Environment',
          ta: 'அன்றாட அறிவியல் மற்றும் சுற்றுச்சூழல்',
        },
      },
      {
        topicId: 'g4-gs-geo',
        title: {
          en: 'Geography of India & Tamil Nadu',
          ta: 'இந்தியா மற்றும் தமிழ்நாட்டின் புவியியல்',
        },
      },
    ],
  },
  {
    examGroup: 'Group 4',
    subject: { en: 'Indian Polity & Economy', ta: 'இந்திய ஆட்சியியல் மற்றும் பொருளாதாரம்' },
    unitNumber: 2,
    unitTitle: { en: 'Indian Polity & Economy', ta: 'இந்திய ஆட்சியியல் மற்றும் பொருளாதாரம்' },
    order: 2,
    topics: [
      {
        topicId: 'g4-pol-rights',
        title: {
          en: 'Fundamental Rights, Duties & Panchayat Raj',
          ta: 'அடிப்படை உரிமைகள், கடமைகள் மற்றும் பஞ்சாயத்து ராஜ்',
        },
      },
      {
        topicId: 'g4-eco-schemes',
        title: {
          en: 'Five Year Plans & Tamil Nadu Welfare Schemes',
          ta: 'ஐந்தாண்டுத் திட்டங்கள் மற்றும் தமிழ்நாடு நலத்திட்டங்கள்',
        },
      },
    ],
  },
];

export async function bulkUploadQuestions(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      res.status(400);
      throw new Error('CSV file is required under field "file"');
    }

    const { validDocs, errors } = await parseQuestionsCsv(req.file.buffer);
    let insertedCount = 0;

    if (validDocs.length > 0) {
      const inserted = await Question.insertMany(validDocs, { ordered: false });
      insertedCount = inserted.length;
    }

    res.status(201).json({
      success: true,
      data: {
        insertedCount,
        errors,
      },
      message: 'CSV processed',
    });
  } catch (error) {
    next(error);
  }
}

export async function seedSyllabus(req, res, next) {
  try {
    const operations = DEFAULT_SYLLABUS_SEED.map((unit) => ({
      updateOne: {
        filter: { examGroup: unit.examGroup, unitNumber: unit.unitNumber },
        update: { $set: unit },
        upsert: true,
      },
    }));

    const result = await Syllabus.bulkWrite(operations);
    const seededCount = (result.upsertedCount || 0) + (result.modifiedCount || 0);

    res.status(200).json({
      success: true,
      data: {
        seededCount,
        totalUnits: DEFAULT_SYLLABUS_SEED.length,
      },
      message: 'Default Group 2 and Group 4 syllabus seeded successfully',
    });
  } catch (error) {
    next(error);
  }
}
