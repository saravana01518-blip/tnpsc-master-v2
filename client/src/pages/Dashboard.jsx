import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const COURSES = [
  {
    id: 'Group 1',
    title: 'Group 1 Services',
    titleTa: 'குரூப் 1 தேர்வுகள்',
    subtitle: 'Prelims & Mains',
    icon: 'military_tech',
    iconColor: 'text-[#072B5E]',
  },
  {
    id: 'Group 2',
    title: 'Group 2 & 2A',
    titleTa: 'குரூப் 2 & 2A',
    subtitle: 'Combined Civil Services',
    icon: 'work',
    iconColor: 'text-[#EA580C]',
  },
  {
    id: 'Group 4',
    title: 'Group 4 & VAO',
    titleTa: 'குரூப் 4 & VAO',
    subtitle: 'Junior Assistant & VAO',
    icon: 'description',
    iconColor: 'text-[#0B3C80]',
  },
];

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = useLanguage();

  const activeGroup = user?.targetExam || 'Group 4';
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/syllabus/${encodeURIComponent(activeGroup)}`)
      .then((res) => {
        if (active) {
          setUnits(res.data?.data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load syllabus right now.');
          setUnits([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeGroup]);

  const streakCount = user?.streak?.currentCount || 0;
  const totalAttempted = user?.stats?.totalAttempted || 0;
  const accuracyPct = user?.stats?.accuracyPct || 0;
  const featuredUnit = units[0];
  const featuredTopic = featuredUnit?.topics?.[0];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <section>
        <h1 className="text-[24px] leading-[32px] font-bold text-[#0F172A]">
          {language === 'ta'
            ? `நல்வரவு${user?.name ? `, ${user.name}` : ''}!`
            : `Welcome back${user?.name ? `, ${user.name}` : ''}!`}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {language === 'ta'
            ? 'வெற்றியை நோக்கிய உங்கள் பயணத்தைத் தொடருங்கள்.'
            : `Preparing for ${activeGroup} — stay consistent with daily practice.`}
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <section className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0F172A]">
            <span className="material-symbols-outlined material-symbols-filled text-[#EA580C]">
              local_fire_department
            </span>
            <span>{language === 'ta' ? 'தினசரி தொடர்ச்சி' : 'Daily Streak'}</span>
          </h2>
          <span className="rounded-full bg-orange-50 px-3 py-0.5 text-xs font-semibold text-[#EA580C]">
            {streakCount} {streakCount === 1 ? 'Day' : 'Days'}
          </span>
        </div>
        <p className="text-sm text-[#64748B]">
          {user
            ? `${totalAttempted} questions attempted • ${accuracyPct}% overall accuracy`
            : 'Sign in or submit a practice quiz to track your daily IST streak.'}
        </p>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316] transition-all"
            style={{ width: `${Math.min(100, streakCount > 0 ? Math.max(20, accuracyPct) : 0)}%` }}
          />
        </div>
      </section>

      {loading ? (
        <Skeleton className="h-32 w-full rounded-2xl" />
      ) : featuredUnit ? (
        <section className="flex flex-col gap-4 rounded-2xl border border-blue-200/80 bg-[#E6EEF8]/60 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#072B5E] uppercase">
              {language === 'ta' ? 'தொடர்ந்து கற்க' : 'Continue Learning'}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#072B5E]">
              {activeGroup} • Unit {featuredUnit.unitNumber}
            </span>
          </div>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-white p-2.5 text-[#072B5E] shadow-2xs">
                <span className="material-symbols-outlined">menu_book</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  {language === 'ta' ? featuredUnit.unitTitle.ta : featuredUnit.unitTitle.en}
                </h3>
                <p className="text-sm text-[#64748B]">
                  {featuredTopic
                    ? language === 'ta'
                      ? featuredTopic.title.ta
                      : featuredTopic.title.en
                    : language === 'ta'
                      ? featuredUnit.subject.ta
                      : featuredUnit.subject.en}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(
                  featuredTopic
                    ? `/practice?examGroup=${encodeURIComponent(activeGroup)}&unitNumber=${featuredUnit.unitNumber}&topicId=${encodeURIComponent(featuredTopic.topicId)}`
                    : `/practice?examGroup=${encodeURIComponent(activeGroup)}`
                )
              }
              className="rounded-full bg-[#072B5E] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#0B3C80] cursor-pointer"
            >
              {language === 'ta' ? 'தொடர்' : 'Resume'}
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-center shadow-xs">
          <p className="text-sm font-semibold text-[#0F172A]">
            No syllabus units found for {activeGroup}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Seed the database in `/server` (`npm run seed`) or choose another exam group below.
          </p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-[#0F172A]">
          {language === 'ta' ? 'தேர்வுப் பிரிவுகள்' : 'Explore Courses'}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {COURSES.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => navigate(`/learn?group=${encodeURIComponent(course.id)}`)}
              className="flex flex-col items-start gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition-all hover:border-orange-300 hover:shadow-md cursor-pointer"
            >
              <span
                className={`material-symbols-outlined material-symbols-filled text-[30px] ${course.iconColor}`}
              >
                {course.icon}
              </span>
              <div>
                <div className="text-base font-semibold text-[#0F172A]">
                  {language === 'ta' ? course.titleTa : course.title}
                </div>
                <div className="text-xs text-[#64748B]">{course.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
