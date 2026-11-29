function LanguageToggle({ value, onChange, className = '' }) {
  const options = [
    { id: 'ta', label: 'தமிழ்' },
    { id: 'en', label: 'EN' },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-1 ${className}`}
      role="group"
      aria-label="Language toggle"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              active
                ? 'bg-[#EA580C] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageToggle;
