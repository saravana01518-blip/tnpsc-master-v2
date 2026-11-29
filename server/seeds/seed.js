import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Question from '../models/Question.js';
import Syllabus from '../models/Syllabus.js';

const SYLLABUS_UNITS = [
  {
    examGroup: 'Group 2',
    subject: { en: 'General Studies', ta: 'பொது அறிவு' },
    unitNumber: 1,
    unitTitle: { en: 'General Science', ta: 'பொது அறிவியல்' },
    order: 1,
    topics: [
      {
        topicId: 'g2-gs-science',
        title: {
          en: 'Nature of Universe, Mechanics & Human Physiology',
          ta: 'பேரண்டத்தின் இயல்பு, இயக்கவியல் மற்றும் மனித உடலியல்',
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
    ],
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'Indian National Movement', ta: 'இந்திய தேசிய இயக்கம்' },
    unitNumber: 7,
    unitTitle: { en: 'Indian National Movement', ta: 'இந்திய தேசிய இயக்கம்' },
    order: 3,
    topics: [
      {
        topicId: 'g2-inm-freedom',
        title: {
          en: 'Early Uprisings & Role of Tamil Nadu in Freedom Struggle',
          ta: 'தொடக்ககால எழுச்சிகள் மற்றும் விடுதலைப் போராட்டத்தில் தமிழ்நாட்டின் பங்கு',
        },
      },
    ],
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'Tamil Nadu History', ta: 'தமிழ்நாடு வரலாறு' },
    unitNumber: 8,
    unitTitle: {
      en: 'History, Culture, Heritage & Socio-Political Movements in Tamil Nadu',
      ta: 'தமிழ்நாட்டின் வரலாறு, மரபு, பண்பாடு மற்றும் சமூக-அரசியல் இயக்கங்கள்',
    },
    order: 4,
    topics: [
      {
        topicId: 'g2-tn-sangam',
        title: {
          en: 'Sangam Literature, Thirukkural & Justice Party',
          ta: 'சங்க இலக்கியம், திருக்குறள் மற்றும் நீதிக்கட்சி',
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
        topicId: 'g4-gs-geo',
        title: {
          en: 'Geography of India & Tamil Nadu Physical Features',
          ta: 'இந்தியா மற்றும் தமிழ்நாட்டின் புவியியல் அமைப்பு',
        },
      },
    ],
  },
  {
    examGroup: 'Group 4',
    subject: { en: 'Indian Polity & TN History', ta: 'இந்திய ஆட்சியியல் மற்றும் தமிழ்நாடு வரலாறு' },
    unitNumber: 2,
    unitTitle: { en: 'Polity, National Movement & TN Heritage', ta: 'ஆட்சியியல், தேசிய இயக்கம் மற்றும் தமிழ்நாடு மரபு' },
    order: 2,
    topics: [
      {
        topicId: 'g4-pol-rights',
        title: {
          en: 'Fundamental Rights, Panchayat Raj & TN Welfare Schemes',
          ta: 'அடிப்படை உரிமைகள், பஞ்சாயத்து ராஜ் மற்றும் தமிழ்நாடு நலத்திட்டங்கள்',
        },
      },
    ],
  },
];

const QUESTIONS = [
  {
    examGroup: 'Group 2',
    subject: { en: 'Indian Polity', ta: 'இந்திய ஆட்சியியல்' },
    unitNumber: 5,
    topicId: 'g2-pol-constitution',
    difficulty: 'easy',
    questionText: {
      en: 'Which Article of the Indian Constitution guarantees the Right to Constitutional Remedies?',
      ta: 'இந்திய அரசியலமைப்பில் அரசியலமைப்புக்குட்பட்டுத் தீர்வு காணும் உரிமையை வழங்கும் சரத்து எது?',
    },
    options: [
      { key: 'A', text: { en: 'Article 19', ta: 'சரத்து 19' } },
      { key: 'B', text: { en: 'Article 21', ta: 'சரத்து 21' } },
      { key: 'C', text: { en: 'Article 32', ta: 'சரத்து 32' } },
      { key: 'D', text: { en: 'Article 226', ta: 'சரத்து 226' } },
    ],
    correctOption: 'C',
    explanation: {
      en: 'Dr. B.R. Ambedkar described Article 32 as the heart and soul of the Indian Constitution.',
      ta: 'சரத்து 32-ஐ இந்திய அரசியலமைப்பின் இதயம் மற்றும் ஆன்மா என டாக்டர் அம்பேத்கர் குறிப்பிட்டார்.',
    },
    yearTag: '2022',
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'Indian National Movement', ta: 'இந்திய தேசிய இயக்கம்' },
    unitNumber: 7,
    topicId: 'g2-inm-freedom',
    difficulty: 'medium',
    questionText: {
      en: 'Who led the Vedaranyam Salt Satyagraha march in Tamil Nadu in April 1930?',
      ta: '1930 ஏப்ரல் மாதம் தமிழ்நாட்டில் நடைபெற்ற வேதாரண்யம் உப்பு சத்தியாகிரகப் பேரணியைத் தலைமையேற்று நடத்தியவர் யார்?',
    },
    options: [
      { key: 'A', text: { en: 'V.O. Chidambaram Pillai', ta: 'வ.உ. சிதம்பரம் பிள்ளை' } },
      { key: 'B', text: { en: 'C. Rajagopalachari', ta: 'சி. ராஜகோபாலாச்சாரி' } },
      { key: 'C', text: { en: 'K. Kamaraj', ta: 'க. காமராஜர்' } },
      { key: 'D', text: { en: 'Subramania Bharati', ta: 'சுப்பிரமணிய பாரதியார்' } },
    ],
    correctOption: 'B',
    explanation: {
      en: 'C. Rajagopalachari led the march from Tiruchirappalli to Vedaranyam in parallel with the Dandi March.',
      ta: 'காந்தியடிகளின் தண்டி யாத்திரைக்கு இணையாக திருச்சியிலிருந்து வேதாரண்யம் வரை ராஜாஜி பேரணியை வழிநடத்தினார்.',
    },
    yearTag: '2021',
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'Tamil Nadu History', ta: 'தமிழ்நாடு வரலாறு' },
    unitNumber: 8,
    topicId: 'g2-tn-sangam',
    difficulty: 'medium',
    questionText: {
      en: 'Who among the Chola kings built the Brihadeeswarar Temple at Thanjavur?',
      ta: 'தஞ்சாவூர் பிரகதீஸ்வரர் கோயிலைக் கட்டிய சோழ மன்னர் யார்?',
    },
    options: [
      { key: 'A', text: { en: 'Rajaraja Chola I', ta: 'முதலாம் ராஜராஜ சோழன்' } },
      { key: 'B', text: { en: 'Rajendra Chola I', ta: 'முதலாம் ராஜேந்திர சோழன்' } },
      { key: 'C', text: { en: 'Kulothunga Chola I', ta: 'முதலாம் குலோத்துங்க சோழன்' } },
      { key: 'D', text: { en: 'Karikala Chola', ta: 'கரிகால சோழன்' } },
    ],
    correctOption: 'A',
    explanation: {
      en: 'Rajaraja Chola I completed the Brihadeeswarar Temple (Peruvudaiyar Kovil) in 1010 CE.',
      ta: 'முதலாம் ராஜராஜ சோழன் கி.பி. 1010-இல் தஞ்சை பெரிய கோயிலைக் கட்டி முடித்தார்.',
    },
    yearTag: '2023',
  },
  {
    examGroup: 'Group 2',
    subject: { en: 'General Studies', ta: 'பொது அறிவு' },
    unitNumber: 1,
    topicId: 'g2-gs-science',
    difficulty: 'easy',
    questionText: {
      en: 'Which vitamin is primarily synthesized in the human skin upon exposure to sunlight?',
      ta: 'சூரிய ஒளி படும்போது மனிதத் தோலில் முதன்மையாக உற்பத்தியாகும் வைட்டமின் எது?',
    },
    options: [
      { key: 'A', text: { en: 'Vitamin A', ta: 'வைட்டமின் A' } },
      { key: 'B', text: { en: 'Vitamin C', ta: 'வைட்டமின் C' } },
      { key: 'C', text: { en: 'Vitamin D', ta: 'வைட்டமின் D' } },
      { key: 'D', text: { en: 'Vitamin K', ta: 'வைட்டமின் K' } },
    ],
    correctOption: 'C',
    explanation: {
      en: 'UVB rays trigger Vitamin D synthesis in the skin, essential for calcium absorption.',
      ta: 'சூரிய ஒளியின் புற ஊதா B கதிர்கள் தோலில் கால்சியம் உறிஞ்சுதலுக்கு அவசியமான வைட்டமின் D-ஐ உருவாக்குகின்றன.',
    },
    yearTag: '2020',
  },
  {
    examGroup: 'Group 4',
    subject: { en: 'General Studies', ta: 'பொது அறிவு' },
    unitNumber: 1,
    topicId: 'g4-gs-geo',
    difficulty: 'easy',
    questionText: {
      en: 'Which is the highest peak in Tamil Nadu?',
      ta: 'தமிழ்நாட்டின் மிக உயரமான சிகரம் எது?',
    },
    options: [
      { key: 'A', text: { en: 'Anamudi', ta: 'ஆனைமுடி' } },
      { key: 'B', text: { en: 'Doddabetta', ta: 'தொட்டபெட்டா' } },
      { key: 'C', text: { en: 'Mahendragiri', ta: 'மகேந்திரகிரி' } },
      { key: 'D', text: { en: 'Velliangiri', ta: 'வெள்ளியங்கிரி' } },
    ],
    correctOption: 'B',
    explanation: {
      en: 'Doddabetta in the Nilgiri Hills is the highest peak in Tamil Nadu at 2,637 metres.',
      ta: 'நீலகிரி மலையில் உள்ள தொட்டபெட்டா (2,637 மீ) தமிழ்நாட்டின் மிக உயரமான சிகரமாகும்.',
    },
    yearTag: '2024',
  },
  {
    examGroup: 'Group 4',
    subject: { en: 'Indian Polity & TN History', ta: 'இந்திய ஆட்சியியல் மற்றும் தமிழ்நாடு வரலாறு' },
    unitNumber: 2,
    topicId: 'g4-pol-rights',
    difficulty: 'medium',
    questionText: {
      en: 'Which Constitutional Amendment Act gave constitutional status to Panchayati Raj Institutions?',
      ta: 'பஞ்சாயத்து ராஜ் அமைப்புகளுக்கு அரசியலமைப்பு அந்தஸ்து வழங்கிய அரசியலமைப்புத் திருத்தச் சட்டம் எது?',
    },
    options: [
      { key: 'A', text: { en: '42nd Amendment Act', ta: '42-வது திருத்தச் சட்டம்' } },
      { key: 'B', text: { en: '44th Amendment Act', ta: '44-வது திருத்தச் சட்டம்' } },
      { key: 'C', text: { en: '73rd Amendment Act', ta: '73-வது திருத்தச் சட்டம்' } },
      { key: 'D', text: { en: '86th Amendment Act', ta: '86-வது திருத்தச் சட்டம்' } },
    ],
    correctOption: 'C',
    explanation: {
      en: 'The 73rd Constitutional Amendment Act of 1992 added Part IX and the 11th Schedule to the Constitution.',
      ta: '1992-ஆம் ஆண்டின் 73-வது அரசியலமைப்புத் திருத்தச் சட்டம் பகுதி IX மற்றும் 11-வது அட்டவணையைச் சேர்த்தது.',
    },
    yearTag: '2023',
  },
];

async function runSeed() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is required to run the seed script');
    process.exit(1);
  }

  await connectDB();

  const syllabusOps = SYLLABUS_UNITS.map((unit) => ({
    updateOne: {
      filter: { examGroup: unit.examGroup, unitNumber: unit.unitNumber },
      update: { $set: unit },
      upsert: true,
    },
  }));
  const syllabusResult = await Syllabus.bulkWrite(syllabusOps);

  const questionOps = QUESTIONS.map((q) => ({
    updateOne: {
      filter: {
        examGroup: q.examGroup,
        topicId: q.topicId,
        'questionText.en': q.questionText.en,
      },
      update: { $set: q },
      upsert: true,
    },
  }));
  const questionResult = await Question.bulkWrite(questionOps);

  console.log(
    `Seed complete — Syllabus upserted/modified: ${(syllabusResult.upsertedCount || 0) + (syllabusResult.modifiedCount || 0)}, Questions upserted/modified: ${(questionResult.upsertedCount || 0) + (questionResult.modifiedCount || 0)}`
  );

  await mongoose.connection.close();
  process.exit(0);
}

runSeed().catch(async (err) => {
  console.error(`Seed failed: ${err.message}`);
  await mongoose.connection.close();
  process.exit(1);
});
