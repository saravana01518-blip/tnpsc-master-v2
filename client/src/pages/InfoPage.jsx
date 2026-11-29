import { Link } from 'react-router-dom';
import { LanguageToggle } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';

const CONTENT = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      body: 'TNPSC Master collects only the profile and practice progress information needed to track your exam preparation. Your study history and quiz scores are never sold or shared with third parties.',
    },
    ta: {
      title: 'தனியுரிமைக் கொள்கை',
      body: 'TNPSC Master உங்கள் தேர்வுத் தயாரிப்பைக் கண்காணிக்கத் தேவையான சுயவிவரம் மற்றும் பயிற்சி முன்னேற்றத் தகவல்களை மட்டுமே சேகரிக்கிறது. உங்கள் தரவுகள் மூன்றாம் தரப்பினருடன் பகிரப்படாது.',
    },
  },
  terms: {
    en: {
      title: 'Terms of Service',
      body: 'Practice questions and syllabus trackers are provided for educational TNPSC exam preparation. Please verify official exam notifications on tnpsc.gov.in.',
    },
    ta: {
      title: 'சேவை விதிமுறைகள்',
      body: 'பயிற்சி வினாக்கள் மற்றும் பாடத்திட்ட கண்காணிப்பு TNPSC தேர்வுத் தயாரிப்புக்காக வழங்கப்படுகின்றன. அதிகாரப்பூர்வ அறிவிப்புகளுக்கு tnpsc.gov.in இணையதளத்தைப் பார்க்கவும்.',
    },
  },
  help: {
    en: {
      title: 'Help Center',
      body: 'Use the top language switch to toggle between தமிழ் and EN at any time. Select a course on Home or open Quiz in the sidebar to start topic-wise practice.',
    },
    ta: {
      title: 'உதவி மையம்',
      body: 'மேலே உள்ள மொழி பொத்தானைப் பயன்படுத்தி எப்போது வேண்டுமானாலும் தமிழ் மற்றும் EN இடையே மாற்றலாம். தலைப்பு வாரியான பயிற்சியைத் தொடங்க முகப்பில் தேர்வைத் தேர்ந்தெடுக்கவும்.',
    },
  },
};

function InfoPage({ pageKey = 'help' }) {
  const { language, setLanguage } = useLanguage();
  const entry = CONTENT[pageKey]?.[language] || CONTENT[pageKey]?.en || CONTENT.help.en;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-5">
      <div className="fixed top-4 right-5 z-10">
        <LanguageToggle value={language} onChange={setLanguage} />
      </div>

      <main className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0F172A]">{entry.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">{entry.body}</p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/login"
            className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#072B5E] hover:bg-slate-50"
          >
            {language === 'ta' ? 'உள்நுழைவுக்குத் திரும்புக' : 'Back to Login'}
          </Link>
          <Link
            to="/"
            className="rounded-xl bg-[#072B5E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B3C80]"
          >
            {language === 'ta' ? 'முகப்பு' : 'Dashboard'}
          </Link>
        </div>
      </main>
    </div>
  );
}

export default InfoPage;
