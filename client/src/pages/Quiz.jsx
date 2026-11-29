import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  LanguageToggle,
  Modal,
  ProgressBar,
} from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { QUIZ_QUESTIONS } from '../data/mockData';

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function Quiz() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isTimed = searchParams.get('mode') !== 'untimed';
  const { language, setLanguage } = useLanguage();
  const { addToast } = useToast();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [showPalette, setShowPalette] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const selectedKey = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100);

  const handleSubmit = useCallback(() => {
    setShowSubmitModal(false);
    addToast('Quiz submitted! Loading analytics...', 'success');
    navigate('/results', {
      state: {
        answers,
        mode: isTimed ? 'timed' : 'untimed',
        timeSpent: isTimed ? 300 - secondsLeft : 0,
      },
    });
  }, [addToast, answers, isTimed, navigate, secondsLeft]);

  useEffect(() => {
    if (!isTimed) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimed]);

  useEffect(() => {
    if (isTimed && secondsLeft === 0) {
      handleSubmit();
    }
  }, [isTimed, secondsLeft, handleSubmit]);

  const selectOption = useCallback(
    (key) => {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
    },
    [currentQuestion.id]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (showSubmitModal) return;
      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        selectOption(key);
      } else if (e.key === 'ArrowRight' && currentIdx < QUIZ_QUESTIONS.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIdx, selectOption, showSubmitModal]);

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = !prev[currentQuestion.id];
      addToast(next ? 'Question flagged for review' : 'Flag removed', 'info');
      return { ...prev, [currentQuestion.id]: next };
    });
  };

  const showExplanation = !isTimed && Boolean(selectedKey);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              Exit
            </Button>
            <div className="text-sm font-semibold text-slate-900">
              Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
            </div>
            <Badge tone={isTimed ? 'warning' : 'primary'}>
              {isTimed ? `⏱ ${formatTime(secondsLeft)}` : 'Practice Mode'}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle value={language} onChange={setLanguage} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPalette((prev) => !prev)}
            >
              {showPalette ? 'Hide Palette' : 'Palette'}
            </Button>
            <Button size="sm" onClick={() => setShowSubmitModal(true)}>
              Submit
            </Button>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-2">
          <ProgressBar
            value={progressPct}
            height="h-1.5"
            tone={isTimed && secondsLeft < 60 ? 'warning' : 'primary'}
          />
        </div>
      </header>

      <div className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 lg:grid-cols-12">
        <div className={showPalette ? 'lg:col-span-8 space-y-5' : 'lg:col-span-12 space-y-5'}>
          <Card className="space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="primary">{currentQuestion.unit}</Badge>
                <span className="text-xs font-medium text-slate-500">
                  {language === 'ta' ? currentQuestion.topicTa : currentQuestion.topicEn}
                </span>
              </div>
              <Button
                variant={flagged[currentQuestion.id] ? 'secondary' : 'ghost'}
                size="sm"
                onClick={toggleFlag}
              >
                {flagged[currentQuestion.id] ? 'Flagged' : 'Flag Question'}
              </Button>
            </div>

            <div className="space-y-3">
              {(language === 'en' || language === 'bilingual') && (
                <p className="text-lg font-semibold leading-relaxed text-slate-900">
                  {currentQuestion.questionEn}
                </p>
              )}
              {(language === 'ta' || language === 'bilingual') && (
                <p className="text-lg font-medium leading-relaxed text-slate-800">
                  {currentQuestion.questionTa}
                </p>
              )}
            </div>

            <div className="space-y-3 pt-1">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedKey === opt.key;
                const isCorrect = opt.key === currentQuestion.correctKey;

                let cardStyle =
                  'border-slate-200 bg-white hover:border-[#1E3A8A]/50 hover:bg-slate-50';
                let badgeStyle = 'border-slate-300 bg-slate-50 text-slate-700';

                if (showExplanation) {
                  if (isCorrect) {
                    cardStyle = 'border-[#10B981] bg-emerald-50/70';
                    badgeStyle = 'border-[#10B981] bg-[#10B981] text-white';
                  } else if (isSelected && !isCorrect) {
                    cardStyle = 'border-[#EF4444] bg-rose-50/70';
                    badgeStyle = 'border-[#EF4444] bg-[#EF4444] text-white';
                  }
                } else if (isSelected) {
                  cardStyle = 'border-[#1E3A8A] bg-blue-50/60 ring-1 ring-[#1E3A8A]';
                  badgeStyle = 'border-[#1E3A8A] bg-[#1E3A8A] text-white';
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => selectOption(opt.key)}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all cursor-pointer ${cardStyle}`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${badgeStyle}`}
                    >
                      {opt.key}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      {(language === 'en' || language === 'bilingual') && (
                        <p className="text-sm font-medium leading-relaxed text-slate-900">
                          {opt.en}
                        </p>
                      )}
                      {(language === 'ta' || language === 'bilingual') && (
                        <p className="text-sm leading-relaxed text-slate-700">{opt.ta}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">
                  Explanation
                </p>
                {(language === 'en' || language === 'bilingual') && (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {currentQuestion.explanationEn}
                  </p>
                )}
                {(language === 'ta' || language === 'bilingual') && (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {currentQuestion.explanationTa}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
              >
                Previous
              </Button>
              <span className="hidden text-xs text-slate-400 sm:inline">
                Shortcuts: A–D to answer, ←/→ to navigate
              </span>
              {currentIdx < QUIZ_QUESTIONS.length - 1 ? (
                <Button onClick={() => setCurrentIdx((i) => i + 1)}>Next Question</Button>
              ) : (
                <Button variant="success" onClick={() => setShowSubmitModal(true)}>
                  Finish Quiz
                </Button>
              )}
            </div>
          </Card>
        </div>

        {showPalette && (
          <aside className="lg:col-span-4">
            <Card className="sticky top-24 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Question Palette</h2>
                <span className="text-xs text-slate-500">
                  {answeredCount}/{QUIZ_QUESTIONS.length} answered
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {QUIZ_QUESTIONS.map((q, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = Boolean(answers[q.id]);
                  const isFlagged = Boolean(flagged[q.id]);

                  let btnClass = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                  if (isFlagged) {
                    btnClass = 'border-[#F59E0B] bg-amber-50 text-amber-800';
                  } else if (isAnswered) {
                    btnClass = 'border-[#10B981] bg-emerald-50 text-emerald-800';
                  }
                  if (isCurrent) {
                    btnClass += ' ring-2 ring-[#1E3A8A] ring-offset-1';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition-all cursor-pointer ${btnClass}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Answered
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Flagged
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Unanswered
                </span>
              </div>
            </Card>
          </aside>
        )}
      </div>

      <Modal
        open={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Submit Quiz?"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowSubmitModal(false)}>
              Continue Quiz
            </Button>
            <Button onClick={handleSubmit}>Submit & View Results</Button>
          </>
        }
      >
        You have answered {answeredCount} of {QUIZ_QUESTIONS.length} questions. Are you ready to
        review your performance?
      </Modal>
    </div>
  );
}

export default Quiz;
