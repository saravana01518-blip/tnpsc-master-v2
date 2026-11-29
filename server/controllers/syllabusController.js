import Question from '../models/Question.js';
import Syllabus from '../models/Syllabus.js';

function normalizeExamGroup(param) {
  const cleaned = String(param || '')
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, ' ');
  if (cleaned === 'group 1' || cleaned === 'group1') return 'Group 1';
  if (cleaned === 'group 2' || cleaned === 'group2') return 'Group 2';
  if (cleaned === 'group 4' || cleaned === 'group4') return 'Group 4';
  return param;
}

export async function getSyllabusByGroup(req, res, next) {
  try {
    const examGroup = normalizeExamGroup(req.params.examGroup);
    if (!['Group 1', 'Group 2', 'Group 4'].includes(examGroup)) {
      res.status(400);
      throw new Error('Invalid examGroup. Expected Group 1, Group 2, or Group 4');
    }

    const [units, topicCounts] = await Promise.all([
      Syllabus.find({ examGroup }).sort({ order: 1, unitNumber: 1 }).lean(),
      Question.aggregate([
        { $match: { examGroup } },
        { $group: { _id: '$topicId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(topicCounts.map((item) => [item._id, item.count]));

    const structured = units.map((unit) => ({
      ...unit,
      topics: (unit.topics || []).map((topic) => ({
        ...topic,
        questionCount: countMap.get(topic.topicId) || 0,
      })),
    }));

    res.status(200).json({
      success: true,
      data: structured,
      message: 'Syllabus fetched successfully',
    });
  } catch (error) {
    next(error);
  }
}
