import { useLocation, useNavigate } from 'react-router-dom';
import { Badge, Button, Card, ProgressBar } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { QUIZ_QUESTIONS } from '../data/mockData';

function Results() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { language } = useLanguage();

  const answers = state?.answers || { q1: 'B', q2: 'C', q3: 'A', q4: 'B', q5: 'C' };
  const total = QUIZ_QUESTIONS.length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctKey).length;
  const accuracy = Math.round((correctCount / total) * 100);

  return (
    <div className="space-y-6">
      <Card className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <Badge tone={accuracy >= 70 ? 'success' : 'warning'}>Result Analytics</Badge>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Score: {correctCount} / {total} ({accuracy}%)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review each bilingual explanation below to reinforce weak areas.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/syllabus')}>
            Back to Syllabus
          </Button>
          <Button onClick={() => navigate('/quiz?mode=timed')}>Retake Quiz</Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-slate-500 uppercase">Correct Answers</p>
          <p className="mt-1 text-2xl font-bold text-[#10B981]">{correctCount}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-slate-500 uppercase">Incorrect / Skipped</p>
          <p className="mt-1 text-2xl font-bold text-[#EF4444]">{total - correctCount}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-slate-500 uppercase">Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{accuracy}%</p>
          <div className="mt-2">
            <ProgressBar value={accuracy} tone={accuracy >= 70 ? 'success' : 'warning'} />
          </div>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Question Review</h2>
        {QUIZ_QUESTIONS.map((q, index) => {
          const userAns = answers[q.id];
          const isCorrect = userAns === q.correctKey;

          return (
            <Card key={q.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">Q{index + 1}</span>
                  <Badge tone="primary">{q.unit}</Badge>
                </div>
                <Badge tone={isCorrect ? 'success' : 'danger'}>
                  {isCorrect ? 'Correct' : userAns ? `Selected ${userAns}` : 'Skipped'} • Answer:{' '}
                  {q.correctKey}
                </Badge>
              </div>

              {(language === 'en' || language === 'bilingual') && (
                <p className="text-sm font-medium leading-relaxed text-slate-900">
                  {q.questionEn}
                </p>
              )}
              {(language === 'ta' || language === 'bilingual') && (
                <p className="text-sm leading-relaxed text-slate-700">{q.questionTa}</p>
              )}

              <div className="rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                {(language === 'en' || language === 'bilingual') && <p>{q.explanationEn}</p>}
                {(language === 'ta' || language === 'bilingual') && (
                  <p className="mt-1 text-slate-600">{q.explanationTa}</p>
                )}
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}

export default Results;
