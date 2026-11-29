import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

function Practice() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const { language } = useLanguage();
  const { addToast } = useToast();

  const examGroup = searchParams.get('examGroup') || user?.targetExam || 'Group 2';
  const unitNumber = searchParams.get('unitNumber') || '';
  const topicId = searchParams.get('topicId') || '';
  const difficulty = searchParams.get('difficulty') || '';
  const mode = searchParams.get('mode') || 'untimed';
  const limit = searchParams.get('limit') || '20';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setCurrentIdx(0);
    setAnswers({});
    setSubmittedResult(null);
    startedAtRef.current = Date.now();

    const params = { examGroup, mode, limit };
    if (unitNumber) params.unitNumber = unitNumber;
    if (topicId) params.topicId = topicId;
    if (difficulty) params.difficulty = difficulty;

    api
      .get('/questions/practice', { params })
      .then((res) => {
        if (active) setQuestions(res.data?.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load practice questions.');
          setQuestions([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [examGroup, unitNumber, topicId, difficulty, mode, limit]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-base font-semibold text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/learn')}
          className="mt-4 rounded-full bg-[#072B5E] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Back to Syllabus
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-xs">
        <p className="text-lg font-semibold text-[#0F172A]">
          No questions found for this selection
        </p>
        <p className="mt-1 text-sm text-[#64748B]">
          Seed sample questions in `/server` (`npm run seed`) or pick another unit/group.
        </p>
        <button
          type="button"
          onClick={() => navigate('/learn')}
          className="mt-5 rounded-full bg-[#072B5E] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          Browse Syllabus
        </button>
      </div>
    );
  }

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Quiz Graded
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">
            Score: {submittedResult.score} / {submittedResult.totalQuestions} (
            {submittedResult.accuracy}%)
          </h1>
          {submittedResult.streak && (
            <p className="mt-1 text-sm font-medium text-[#EA580C]">
              🔥 Active Streak: {submittedResult.streak.currentCount} day(s)
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="rounded-full bg-[#072B5E] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              View Progress
            </button>
            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="rounded-full border border-[#E2E8F0] bg-white px-5 py-2.5 text-xs font-semibold text-[#072B5E] cursor-pointer"
            >
              More Topics
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentIdx];
  const selectedKey = answers[question._id];
  const isAnswered = Boolean(selectedKey);
  const canShowFeedback = mode !== 'timed' && isAnswered && Boolean(question.correctOption);
  const isUserCorrect = selectedKey === question.correctOption;
  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);

  const selectOption = (key) => {
    if (mode !== 'timed' && isAnswered) return;
    setAnswers((prev) => ({ ...prev, [question._id]: key }));
  };

  const handleResetQuestion = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[question._id];
      return next;
    });
  };

  const submitAttempt = async () => {
    setSubmitting(true);
    try {
      const durationSec = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      );
      const payload = {
        mode: topicId ? 'topic' : mode === 'timed' ? 'timed' : 'untimed',
        examGroup,
        topicId: topicId || null,
        durationSec,
        answers: questions.map((q) => ({
          questionId: q._id,
          selectedOption: answers[q._id] || null,
          timeTakenSec: 0,
        })),
      };

      const res = await api.post('/quiz/submit', payload);
      setSubmittedResult(res.data?.data || null);
      if (user) {
        await refreshUser();
      }
      addToast('Quiz submitted!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit quiz', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      submitAttempt();
    }
  };

  const handleSkip = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      submitAttempt();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
      <div className="mb-6 flex w-full items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] leading-[28px] font-bold text-[#072B5E]">
            {language === 'ta' ? question.subject.ta : question.subject.en}
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 shadow-2xs">
          <span className="text-xs font-semibold text-[#475569] tabular-nums">
            Q {currentIdx + 1}/{questions.length}
          </span>
          <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#EA580C] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative mb-6 w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="absolute top-0 left-0 h-full w-1 bg-[#072B5E]/20" />

        <div className="mb-5">
          <p className="text-[18px] leading-[28px] font-medium text-[#0F172A]">
            {language === 'ta' ? question.questionText.ta : question.questionText.en}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {question.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const isCorrectOption = opt.key === question.correctOption;

            let cardClasses =
              'border border-[#E2E8F0] bg-white hover:border-[#072B5E]/40 hover:bg-slate-50/80 cursor-pointer';
            let badgeClasses = 'border border-slate-300 bg-slate-100 text-slate-800';
            let textClasses = 'text-[#0F172A]';

            if (canShowFeedback) {
              cardClasses = 'border border-[#E2E8F0] bg-slate-50/40 opacity-75 cursor-default';
              if (isCorrectOption) {
                cardClasses = 'border-2 border-[#10B981] bg-emerald-50/80 cursor-default';
                badgeClasses = 'border-[#10B981] bg-[#10B981] text-white';
                textClasses = 'font-semibold text-emerald-950';
              } else if (isSelected && !isCorrectOption) {
                cardClasses = 'border-2 border-[#EF4444] bg-rose-50/80 cursor-default';
                badgeClasses = 'border-[#EF4444] bg-[#EF4444] text-white';
                textClasses = 'font-semibold text-rose-950';
              }
            } else if (isSelected) {
              cardClasses = 'border-2 border-[#072B5E] bg-[#E6EEF8]/60';
              badgeClasses = 'border-[#072B5E] bg-[#072B5E] text-white';
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={mode !== 'timed' && isAnswered}
                onClick={() => selectOption(opt.key)}
                className={`flex w-full items-start gap-4 rounded-xl p-4 text-left transition-all ${cardClasses}`}
              >
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${badgeClasses}`}
                >
                  {canShowFeedback && isCorrectOption ? (
                    <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                      check
                    </span>
                  ) : canShowFeedback && isSelected && !isCorrectOption ? (
                    <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                      close
                    </span>
                  ) : (
                    opt.key
                  )}
                </div>
                <span className={`block text-[16px] leading-[24px] ${textClasses}`}>
                  {language === 'ta' ? opt.text.ta : opt.text.en}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {canShowFeedback && (
        <div
          className={`mb-6 w-full rounded-2xl border p-5 ${
            isUserCorrect
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-rose-200 bg-rose-50/60'
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`material-symbols-outlined text-[20px] ${
                  isUserCorrect ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {isUserCorrect ? 'check_circle' : 'info'}
              </span>
              <h3
                className={`text-sm font-bold ${
                  isUserCorrect ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {isUserCorrect
                  ? language === 'ta'
                    ? 'சரியான பதில்!'
                    : 'Correct Answer!'
                  : language === 'ta'
                    ? `தவறான பதில் — சரியான விடை: ${question.correctOption}`
                    : `Incorrect — Correct Answer: ${question.correctOption}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleResetQuestion}
              className="text-xs font-semibold text-[#072B5E] hover:underline cursor-pointer"
            >
              {language === 'ta' ? 'மீண்டும் முயற்சி' : 'Reset'}
            </button>
          </div>
          <p className="text-sm leading-relaxed text-[#0F172A]">
            {language === 'ta' ? question.explanation?.ta : question.explanation?.en}
          </p>
        </div>
      )}

      <div className="flex w-full gap-4">
        <button
          type="button"
          disabled={submitting}
          onClick={handleSkip}
          className="flex-1 rounded-full border border-[#E2E8F0] bg-white px-4 py-3 text-center text-xs font-semibold tracking-wide text-[#072B5E] transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          {language === 'ta' ? 'தவிர்' : 'Skip'}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={handleNext}
          className="flex-[2] rounded-full bg-[#072B5E] px-4 py-3 text-center text-xs font-semibold tracking-wide text-white shadow-xs transition-all hover:bg-[#0B3C80] active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? 'Submitting...'
            : currentIdx < questions.length - 1
              ? language === 'ta'
                ? 'அடுத்த கேள்வி'
                : 'Next Question'
              : language === 'ta'
                ? 'சமர்ப்பிக்கவும்'
                : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
}

export default Practice;
