import { useEffect, useState } from 'react';
import api from '../api/axios';

function Home() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let active = true;

    api
      .get('/health')
      .then((res) => {
        if (active) {
          setStatus(res.data?.status === 'ok' ? 'ok' : 'error');
        }
      })
      .catch(() => {
        if (active) {
          setStatus('error');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        MERN Stack Ready
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Frontend and backend scaffolded for Vercel, Render, and MongoDB Atlas.
      </p>
      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium">
        <span
          className={`h-2 w-2 rounded-full ${
            status === 'ok'
              ? 'bg-emerald-500'
              : status === 'checking'
                ? 'bg-amber-500'
                : 'bg-rose-500'
          }`}
        />
        <span>API Status: {status}</span>
      </div>
    </section>
  );
}

export default Home;
