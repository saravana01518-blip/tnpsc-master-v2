import Question from '../models/Question.js';

export async function getPracticeQuestions(req, res, next) {
  try {
    const { examGroup, unitNumber, topicId, difficulty, mode, limit } = req.query;

    const filter = {};
    if (examGroup) filter.examGroup = examGroup;
    if (unitNumber) filter.unitNumber = Number(unitNumber);
    if (topicId) filter.topicId = String(topicId).trim();
    if (difficulty) filter.difficulty = String(difficulty).trim().toLowerCase();

    const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const isTimed = String(mode || '').toLowerCase() === 'timed';

    const projection = isTimed ? '-correctOption -explanation' : '';
    const questions = await Question.find(filter)
      .select(projection)
      .limit(parsedLimit)
      .lean();

    res.status(200).json({
      success: true,
      data: questions,
      message: 'Practice questions fetched successfully',
    });
  } catch (error) {
    next(error);
  }
}
