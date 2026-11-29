import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import Dashboard from './pages/Dashboard';
import ForgotPassword from './pages/ForgotPassword';
import InfoPage from './pages/InfoPage';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Practice from './pages/Practice';
import Progress from './pages/Progress';
import Register from './pages/Register';
import Subjects from './pages/Subjects';

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ToastProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/learn" element={<Subjects />} />
                <Route path="/syllabus" element={<Subjects />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/quiz" element={<Practice />} />
                <Route path="/profile" element={<Progress />} />
                <Route path="/results" element={<Progress />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/privacy" element={<InfoPage pageKey="privacy" />} />
              <Route path="/terms" element={<InfoPage pageKey="terms" />} />
              <Route path="/help" element={<InfoPage pageKey="help" />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
