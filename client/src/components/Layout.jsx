import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LanguageToggle } from './ui';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const BOTTOM_NAV = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/learn', label: 'Quiz', icon: 'quiz' },
  { to: '/profile', label: 'Progress', icon: 'person' },
  { to: '/login', label: 'Account', icon: 'login' },
];

function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'G';

  const streakCount = user?.streak?.currentCount || 0;

  const drawerLinks = [
    { to: '/', label: 'Home', icon: 'home' },
    { to: '/learn', label: 'Quiz', icon: 'quiz' },
    { to: '/profile', label: 'My Progress', icon: 'person' },
    ...(!user ? [{ to: '/login', label: 'Account / Login', icon: 'login' }] : []),
  ];

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-16 pb-24 text-slate-900 md:pb-10 md:pl-72">
      <header className="fixed top-0 right-0 left-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="-ml-2 rounded-full p-2 text-slate-700 transition-colors hover:bg-slate-100 active:scale-95 md:hidden cursor-pointer"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <img
              src="/logo.jpg"
              alt="TNPSC Master Logo"
              className="h-9 w-9 rounded-full border border-slate-200/80 object-cover"
            />
            <span className="text-[19px] font-bold tracking-tight text-[#0F172A]">
              TNPSC Master
            </span>
          </button>
        </div>

        <LanguageToggle value={language} onChange={setLanguage} />
      </header>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/80 bg-white px-4 py-6 transition-transform md:translate-x-0 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#072B5E] text-sm font-bold text-white shadow-xs">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[15px] font-semibold text-slate-900">
                {user ? user.name : 'Guest Aspirant'}
              </h2>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#EA580C]">
                  {user ? `${user.targetExam} Aspirant` : 'Guest Mode'}
                </span>
                {user && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    🔥 {streakCount}d
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Sidebar navigation">
          {drawerLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all ${
                  isActive
                    ? 'border border-orange-200/70 bg-orange-50/90 font-semibold text-[#EA580C] shadow-2xs'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'material-symbols-filled text-[#EA580C]' : 'text-slate-500'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-auto flex items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-[14px] font-medium text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              <span>Logout</span>
            </button>
          )}
        </nav>
      </aside>

      <main className="mx-auto max-w-5xl px-5 py-7">
        <Outlet />
      </main>

      <nav
        className="fixed right-0 bottom-0 left-0 z-50 flex h-20 items-center justify-around border-t border-slate-200/80 bg-white/95 px-2 backdrop-blur-md md:hidden"
        aria-label="Bottom navigation"
      >
        {BOTTOM_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex h-14 w-16 flex-col items-center justify-center rounded-xl transition-all ${
                isActive
                  ? 'bg-orange-50 font-semibold text-[#EA580C]'
                  : 'text-slate-500 hover:bg-slate-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`material-symbols-outlined mb-0.5 text-[22px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[11px] leading-[14px]">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Layout;
