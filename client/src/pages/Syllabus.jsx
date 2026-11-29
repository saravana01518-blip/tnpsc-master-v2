import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, ProgressBar } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { SYLLABUS_UNITS } from '../data/mockData';

function Syllabus() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [expandedUnits, setExpandedUnits] = useState({ 'unit-1': true, 'unit-8': true });

  const toggleUnit = (unitId) => {
    setExpandedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SYLLABUS_UNITS;

    return SYLLABUS_UNITS.map((unit) => {
      const unitMatches =
        unit.titleEn.toLowerCase().includes(q) ||
        unit.titleTa.toLowerCase().includes(q) ||
        unit.code.toLowerCase().includes(q);
      const matchingTopics = unit.topics.filter(
        (t) => t.titleEn.toLowerCase().includes(q) || t.titleTa.toLowerCase().includes(q)
      );

      if (unitMatches) return unit;
      if (matchingTopics.length > 0) return { ...unit, topics: matchingTopics };
      return null;
    }).filter(Boolean);
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hierarchical Syllabus
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track unit-wise completion and launch targeted bilingual practice.
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search units or topics (EN / தமிழ்)..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none sm:w-80"
        />
      </div>

      {filteredUnits.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-base font-semibold text-slate-900">No matching topics found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another keyword or clear your search filter.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setQuery('')}>
            Clear Search
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredUnits.map((unit) => {
            const isOpen = Boolean(expandedUnits[unit.id] || query.trim());
            return (
              <Card key={unit.id} padding="p-0" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleUnit(unit.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge tone="primary">{unit.code}</Badge>
                      <span className="text-xs font-medium text-slate-500">
                        {unit.topics.length} topics • {unit.progress}% complete
                      </span>
                    </div>
                    {(language === 'en' || language === 'bilingual') && (
                      <h2 className="text-base font-semibold text-slate-900">{unit.titleEn}</h2>
                    )}
                    {(language === 'ta' || language === 'bilingual') && (
                      <p className="text-sm leading-relaxed text-slate-600">{unit.titleTa}</p>
                    )}
                    <div className="max-w-md pt-1">
                      <ProgressBar
                        value={unit.progress}
                        tone={unit.progress >= 75 ? 'success' : 'primary'}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-500">
                    {isOpen ? 'Hide' : 'Expand'}
                  </span>
                </button>

                {isOpen && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100 bg-slate-50/50">
                    {unit.topics.map((topic) => {
                      const pct = Math.round(
                        (topic.completedQuestions / topic.totalQuestions) * 100
                      );
                      return (
                        <div
                          key={topic.id}
                          className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            {(language === 'en' || language === 'bilingual') && (
                              <p className="text-sm font-medium text-slate-900">{topic.titleEn}</p>
                            )}
                            {(language === 'ta' || language === 'bilingual') && (
                              <p className="text-sm leading-relaxed text-slate-600">
                                {topic.titleTa}
                              </p>
                            )}
                            <div className="flex items-center gap-3 pt-1">
                              <div className="w-32">
                                <ProgressBar
                                  value={pct}
                                  height="h-1.5"
                                  tone={pct >= 80 ? 'success' : 'primary'}
                                />
                              </div>
                              <span className="text-xs text-slate-500">
                                {topic.completedQuestions}/{topic.totalQuestions} Qs
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addToast('Topic bookmarked for revision', 'info')}
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => navigate(`/quiz?topic=${topic.id}&mode=untimed`)}
                            >
                              Practice
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Syllabus;
