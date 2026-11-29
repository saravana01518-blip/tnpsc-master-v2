import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const COPY = {
  en: {
    title: 'Reset Password',
    subtitle: 'Enter your registered email or mobile number to receive a reset link.',
    label: 'Email or Phone Number',
    placeholder: 'name@example.com',
    submit: 'Send Reset Link',
    sent: 'If an account matches, a reset link has been sent.',
    back: 'Back to Login',
  },
  ta: {
    title: 'கடவுச்சொல்லை மீட்டமைக்கவும்',
    subtitle: 'மீட்டமைப்பு இணைப்பைப் பெற உங்கள் பதிவுசெய்த மின்னஞ்சல் அல்லது கைபேசி எண்ணை உள்ளிடவும்.',
    label: 'மின்னஞ்சல் அல்லது போன்',
    placeholder: 'name@example.com',
    submit: 'மீட்டமைப்பு இணைப்பை அனுப்பவும்',
    sent: 'கணக்கு பொருந்தினால், மீட்டமைப்பு இணைப்பு அனுப்பப்பட்டுள்ளது.',
    back: 'உள்நுழைவுக்குத் திரும்புக',
  },
};

function ForgotPassword() {
  const { language, setLanguage } = useLanguage();
  const { addToast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const t = COPY[language] || COPY.en;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast(t.sent, 'success');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-5">
      <div className="fixed top-4 right-5 z-10">
        <LanguageToggle value={language} onChange={setLanguage} />
      </div>

      <main className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#EA580C]">
            <span className="material-symbols-outlined">lock_reset</span>
          </div>
          <h1 className="text-xl font-bold text-[#0F172A]">{t.title}</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">{t.subtitle}</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#475569]">{t.label}</label>
            <input
              type="text"
              required
              placeholder={t.placeholder}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-base text-[#0F172A] focus:border-[#072B5E] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#072B5E] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B3C80] cursor-pointer"
          >
            {t.submit}
          </button>
        </form>

        {submitted && (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-center text-xs font-medium text-emerald-700">
            {t.sent}
          </p>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm font-semibold text-[#072B5E] hover:underline">
            {t.back}
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ForgotPassword;
