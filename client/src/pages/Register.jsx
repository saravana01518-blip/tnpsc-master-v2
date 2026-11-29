import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LanguageToggle } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
  en: {
    heading: 'Create Account',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your full name',
    emailLabel: 'Email',
    examLabel: 'Target Exam',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Create a password (min 6 chars)',
    submit: 'Register',
    processing: 'Creating account...',
    haveAccount: 'Already have an account?',
    login: 'Login',
    successTitle: 'Registration Successful!',
    successDesc: 'Welcome to TNPSC Master. Start your learning journey today.',
    goDashboard: 'Go to Dashboard',
  },
  ta: {
    heading: 'கணக்கை உருவாக்கவும்',
    nameLabel: 'முழு பெயர்',
    namePlaceholder: 'உங்கள் முழு பெயரை உள்ளிடவும்',
    emailLabel: 'மின்னஞ்சல்',
    examLabel: 'இலக்கு தேர்வு',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'கடவுச்சொல்லை உருவாக்கவும் (குறைந்தது 6 எழுத்துகள்)',
    submit: 'பதிவு செய்க',
    processing: 'செயலாக்கப்படுகிறது...',
    haveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    login: 'உள்நுழையவும்',
    successTitle: 'பதிவு வெற்றிகரமாக முடிந்தது!',
    successDesc: 'TNPSC Master-க்கு நல்வரவு. உங்கள் கற்றல் பயணத்தை இன்றே தொடங்குங்கள்.',
    goDashboard: 'முகப்புக்குச் செல்லவும்',
  },
};

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [targetExam, setTargetExam] = useState('Group 4');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const t = COPY[language] || COPY.en;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password, targetExam });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-5">
      <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2.5 text-[20px] font-bold text-[#072B5E]">
          <img
            src="/logo.jpg"
            alt="TNPSC Master Logo"
            className="h-9 w-9 rounded-full border border-slate-200 object-cover"
          />
          <span>TNPSC Master</span>
        </Link>
        <LanguageToggle value={language} onChange={setLanguage} />
      </header>

      <main className="mt-20 mb-8 w-full max-w-[480px]">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <h1 className="text-[26px] leading-[34px] font-bold text-[#072B5E]">
              {t.heading}
            </h1>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label className="block text-xs font-semibold tracking-wide text-[#475569]">
                {t.nameLabel}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-[#64748B]">
                  person
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-4 pl-12 text-base outline-none focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold tracking-wide text-[#475569]">
                {t.emailLabel}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-[#64748B]">
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-4 pl-12 text-base outline-none focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold tracking-wide text-[#475569]">
                {t.examLabel}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-[#64748B]">
                  school
                </span>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-10 pl-12 text-base outline-none focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15"
                >
                  <option value="Group 1">Group 1 Services</option>
                  <option value="Group 2">Group 2 &amp; 2A Services</option>
                  <option value="Group 4">Group 4 &amp; VAO</option>
                </select>
                <span className="material-symbols-outlined pointer-events-none absolute right-4 text-[#64748B]">
                  expand_more
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold tracking-wide text-[#475569]">
                {t.passwordLabel}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-[#64748B]">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-12 pl-12 text-base outline-none focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 text-[#64748B] hover:text-[#072B5E] cursor-pointer"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#072B5E] py-3.5 font-semibold text-white shadow-xs transition-all hover:bg-[#0B3C80] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? t.processing : t.submit}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#64748B]">
              {t.haveAccount}
              <Link to="/login" className="ml-1.5 font-semibold text-[#072B5E] hover:underline">
                {t.login}
              </Link>
            </p>
          </div>
        </div>
      </main>

      {success && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#EA580C]">
              <span className="material-symbols-outlined material-symbols-filled text-[34px]">
                check_circle
              </span>
            </div>
            <h2 className="mb-2 text-xl font-bold text-[#0F172A]">{t.successTitle}</h2>
            <p className="mb-6 text-sm text-[#64748B]">{t.successDesc}</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full rounded-xl bg-[#072B5E] py-3 font-semibold text-white transition-transform active:scale-95 cursor-pointer"
            >
              {t.goDashboard}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;
