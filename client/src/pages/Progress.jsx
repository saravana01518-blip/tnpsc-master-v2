import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

function Progress() {
  const navigate = useNavigate();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { language } = useLanguage();

  const [history, setHistory] = useState({ attempts: [], topicAccuracy: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    let active = true;
    setLoading(true);
    setError('');

    Promise.all([api.get('/quiz/history'), refreshUser()])
      .then(([historyRes]) => {
        if (active) {
          setHistory(historyRes.data?.data || { attempts: [], topicAccuracy: [] });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load quiz history.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-56 rounded-xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-64 rounded-2xl lg:col-span-4" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-8" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#EA580C]">
          <span className="material-symbols-outlined text-[28px]">person</span>
        </div>
        <h1 className="text-xl font-bold text-[#0F172A]">
          {language === 'ta' ? 'முன்னேற்றத்தைக் காண உள்நுழையவும்' : 'Sign in to view your progress'}
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Track your daily IST streak, topic-wise accuracy, and recent quiz attempts.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-full bg-[#072B5E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3C80]"
          >
            Login
          </Link>
          <Link
            to="/learn"
            className="rounded-full border border-[#E2E8F0] px-5 py-2.5 text-xs font-semibold text-[#072B5E] hover:bg-slate-50"
          >
            Practice as Guest
          </Link>
        </div>
      </div>
    );
  }

  const totalAttempted = user.stats?.totalAttempted || 0;
  const totalCorrect = user.stats?.totalCorrect || 0;
  const accuracy = user.stats?.accuracyPct || 0;
  const streakCount = user.streak?.currentCount || 0;
  const longestStreak = user.streak?.longestCount || 0;

  const circumference = 251.2;
  const dashOffset = circumference - (circumference * accuracy) / 100;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-[36px] font-bold tracking-tight text-[#0F172A]">
          {language === 'ta' ? 'எனது முன்னேற்றம்' : 'My Progress'}
        </h1>
        <p className="text-sm text-[#64748B]">
          {user.name} • {user.targetExam}
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">Overall Accuracy</h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {accuracy >= 70 ? 'On Track' : 'Keep Going'}
            </span>
          </div>

          <div className="relative my-5 flex items-center justify-center">
            <svg className="h-32 w-32" viewBox="0 0 100 100">
              <circle
                className="stroke-slate-100"
                cx="50"
                cy="50"
                fill="transparent"
                r="40"
                strokeWidth="8"
              />
              <circle
                className="progress-ring__circle stroke-[#EA580C]"
                cx="50"
                cy="50"
                fill="transparent"
                r="40"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeWidth="8"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-[#0F172A]">
                {accuracy}%
              </span>
            </div>
          </div>

          <p className="text-center text-xs text-[#64748B]">
            Across {totalAttempted} total questions
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
          <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#072B5E]">
              <span className="material-symbols-outlined text-[20px]">quiz</span>
            </div>
            <div className="mt-6">
              <p className="text-xs font-medium text-[#64748B]">Total Questions</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {totalAttempted}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#EA580C]">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
            </div>
            <div className="mt-6">
              <p className="text-xs font-medium text-[#64748B]">Correct Answers</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                {totalCorrect}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#EA580C]">
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  local_fire_department
                </span>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#475569] whitespace-nowrap">
                Best: {longestStreak}d
              </span>
            </div>
            <div className="mt-6">
              <p className="text-xs font-medium text-[#64748B]">Active Streak</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap tabular-nums">
                {streakCount} {streakCount === 1 ? 'Day' : 'Days'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {history.topicAccuracy.length === 0 && history.attempts.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
          <p className="text-base font-semibold text-[#0F172A]">No quiz attempts yet</p>
          <p className="mt-1 text-sm text-[#64748B]">
            Complete a practice set to unlock topic-wise accuracy analytics.
          </p>
          <button
            type="button"
            onClick={() => navigate('/learn')}
            className="mt-4 rounded-full bg-[#072B5E] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Start Practicing
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">Topic Performance</h2>
              <span className="text-xs font-medium text-[#64748B]">Accuracy %</span>
            </div>
            <div className="space-y-4">
              {history.topicAccuracy.map((topic) => (
                <div key={topic.topicId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#0F172A]">{topic.topicId}</span>
                    <span className="text-xs font-semibold text-[#EA580C] tabular-nums">
                      {topic.accuracyPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316]"
                      style={{ width: `${topic.accuracyPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-base font-semibold text-[#0F172A]">Recent Attempts</h2>
            <div className="space-y-2.5">
              {history.attempts.slice(0, 5).map((attempt) => {
                const pct =
                  attempt.totalQuestions > 0
                    ? Math.round((attempt.score / attempt.totalQuestions) * 100)
                    : 0;
                return (
                  <div
                    key={attempt._id}
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        {attempt.examGroup} {attempt.topicId ? `• ${attempt.topicId}` : ''}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {new Date(attempt.completedAt).toLocaleDateString()} • {attempt.mode}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#072B5E] tabular-nums">
                      {attempt.score}/{attempt.totalQuestions} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Progress;
