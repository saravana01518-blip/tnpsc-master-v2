import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { Skeleton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const EXAM_GROUPS = ['Group 1', 'Group 2', 'Group 4'];

function normalizeGroup(raw, fallback) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, ' ');
  if (cleaned === 'group 1' || cleaned === 'group1') return 'Group 1';
  if (cleaned === 'group 2' || cleaned === 'group2') return 'Group 2';
  if (cleaned === 'group 4' || cleaned === 'group4') return 'Group 4';
  return fallback;
}

function Subjects() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { language } = useLanguage();

  const activeGroup = normalizeGroup(
    searchParams.get('group'),
    user?.targetExam || 'Group 4'
  );

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/syllabus/${encodeURIComponent(activeGroup)}`)
      .then((res) => {
        if (active) setUnits(res.data?.data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load syllabus.');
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

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (unit) =>
        unit.unitTitle.en.toLowerCase().includes(q) ||
        unit.unitTitle.ta.toLowerCase().includes(q) ||
        unit.subject.en.toLowerCase().includes(q) ||
        unit.subject.ta.toLowerCase().includes(q) ||
        (unit.topics || []).some(
          (t) => t.title.en.toLowerCase().includes(q) || t.title.ta.toLowerCase().includes(q)
        )
    );
  }, [units, query]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-[36px] font-bold tracking-tight text-[#0F172A]">
            {activeGroup} — {language === 'ta' ? 'பாடத்திட்டம்' : 'Syllabus & Quiz'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {language === 'ta'
              ? 'பயிற்சி தொடங்க ஒரு தலைப்பைத் தேர்ந்தெடுக்கவும்.'
              : 'Select a unit or topic to start focused practice.'}
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-1 shadow-2xs">
          {EXAM_GROUPS.map((group) => {
            const active = activeGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSearchParams({ group })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#072B5E] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full">
        <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-[#64748B]">
          search
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={language === 'ta' ? 'தலைப்புகளைத் தேடு...' : 'Search units or topics...'}
          className="h-12 w-full rounded-full border border-[#E2E8F0] bg-white pr-4 pl-12 text-base text-[#0F172A] shadow-2xs outline-none focus:border-[#072B5E] focus:ring-2 focus:ring-[#072B5E]/15"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : filteredUnits.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-xs">
          <p className="text-lg font-semibold text-[#0F172A]">
            {units.length === 0
              ? `No syllabus units seeded for ${activeGroup}`
              : 'No matching topics'}
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            {units.length === 0
              ? 'Run `npm run seed` in `/server` or switch exam group above.'
              : 'Try clearing your search filter.'}
          </p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 rounded-full border border-[#072B5E] px-4 py-1.5 text-xs font-semibold text-[#072B5E] hover:bg-slate-50 cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredUnits.map((unit) => (
            <div
              key={unit._id || unit.unitNumber}
              className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div>
                  <span className="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#EA580C]">
                    Unit {unit.unitNumber}
                  </span>
                  <h2 className="mt-1.5 text-lg font-semibold text-[#0F172A]">
                    {language === 'ta' ? unit.unitTitle.ta : unit.unitTitle.en}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/practice?examGroup=${encodeURIComponent(activeGroup)}&unitNumber=${unit.unitNumber}`
                    )
                  }
                  className="rounded-full bg-[#072B5E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3C80] cursor-pointer"
                >
                  {language === 'ta' ? 'அலகு பயிற்சி' : 'Practice Unit'}
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {(unit.topics || []).map((topic) => (
                  <button
                    key={topic.topicId}
                    type="button"
                    onClick={() =>
                      navigate(
                        `/practice?examGroup=${encodeURIComponent(activeGroup)}&unitNumber=${unit.unitNumber}&topicId=${encodeURIComponent(topic.topicId)}`
                      )
                    }
                    className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#0F172A]">
                        {language === 'ta' ? topic.title.ta : topic.title.en}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {topic.questionCount || 0} questions available
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-[#64748B]">
                      chevron_right
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Subjects;
