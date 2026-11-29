import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LanguageToggle } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const COPY = {
  en: {
    title: 'Login',
    subtitle: 'Access your academic progress and materials',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Password',
    forgot: 'Forgot Password?',
    submit: 'Login',
    submitting: 'Signing in...',
    or: 'OR',
    noAccount: "Don't have an account?",
    createAccount: 'Create Account',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    help: 'Help Center',
    signedIn: 'Signed in successfully!',
  },
  ta: {
    title: 'உள்நுழையவும்',
    subtitle: 'உங்கள் கல்வி முன்னேற்றம் மற்றும் பாடங்களை அணுகவும்',
    emailLabel: 'மின்னஞ்சல்',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'கடவுச்சொல்',
    forgot: 'கடவுச்சொல் மறந்ததா?',
    submit: 'உள்நுழையவும்',
    submitting: 'உள்நுழைகிறது...',
    or: 'அல்லது',
    noAccount: 'கணக்கு இல்லையா?',
    createAccount: 'கணக்கை உருவாக்கவும்',
    privacy: 'தனியுரிமைக் கொள்கை',
    terms: 'சேவை விதிமுறைகள்',
    help: 'உதவி மையம்',
    signedIn: 'வெற்றிகரமாக உள்நுழைந்துவிட்டீர்கள்!',
  },
};

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const t = COPY[language] || COPY.en;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      addToast(t.signedIn, 'success');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-5">
      <div className="fixed top-4 right-5 z-10">
        <LanguageToggle value={language} onChange={setLanguage} />
      </div>

      <main className="flex w-full max-w-md flex-col items-center">
        <div className="mb-8 text-center">
          <img
            src="/logo.jpg"
            alt="TNPSC Master Logo"
            className="mx-auto mb-3 h-24 w-24 rounded-2xl object-contain"
          />
          <h1 className="text-[22px] leading-[28px] font-bold tracking-tight text-[#072B5E]">
            TNPSC Master
          </h1>
        </div>

        <section className="flex w-full flex-col gap-6 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <header className="text-center">
            <h2 className="text-[20px] leading-[28px] font-semibold text-[#0F172A]">
              {t.title}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">{t.subtitle}</p>
          </header>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold tracking-wide text-[#475569]">
                {t.emailLabel}
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-[#64748B]">
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-4 pl-12 text-base text-[#0F172A] transition-all focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold tracking-wide text-[#475569]">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-[#64748B]">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-3 pr-12 pl-12 text-base text-[#0F172A] transition-all focus:border-[#072B5E] focus:bg-white focus:ring-2 focus:ring-[#072B5E]/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-[#64748B] hover:text-[#072B5E] cursor-pointer"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#072B5E] hover:text-[#EA580C] hover:underline"
              >
                {t.forgot}
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#072B5E] py-3.5 text-base font-semibold text-white shadow-xs transition-all hover:bg-[#0B3C80] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? t.submitting : t.submit}</span>
              <span className="material-symbols-outlined text-[20px]">login</span>
            </button>
          </form>

          <div className="relative my-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#E2E8F0]" />
            </div>
            <div className="relative flex justify-center text-xs font-semibold">
              <span className="bg-white px-2 text-[#64748B]">{t.or}</span>
            </div>
          </div>

          <div className="text-center">
            <p className="mb-2 text-sm text-[#64748B]">{t.noAccount}</p>
            <Link
              to="/register"
              className="block w-full rounded-xl border border-[#072B5E] py-3 text-sm font-semibold text-[#072B5E] transition-colors hover:bg-slate-50"
            >
              {t.createAccount}
            </Link>
          </div>
        </section>

        <footer className="mt-8 flex flex-wrap justify-center gap-5 text-xs font-semibold text-[#64748B]">
          <Link to="/privacy" className="hover:text-[#072B5E]">
            {t.privacy}
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/terms" className="hover:text-[#072B5E]">
            {t.terms}
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/help" className="hover:text-[#072B5E]">
            {t.help}
          </Link>
        </footer>
      </main>
    </div>
  );
}

export default Login;
