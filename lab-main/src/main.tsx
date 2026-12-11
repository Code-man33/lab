import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

const root = createRoot(document.getElementById('root')!);
const hasSupabaseConfig =
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY);

if (hasSupabaseConfig) {
  void import('./App.tsx').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
} else {
  root.render(
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12 text-slate-800">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
          PR LIFE LABS
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Connect your Supabase project
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The app can’t load patient and test data until its Supabase connection
          is configured. Create a <code className="rounded bg-slate-100 px-1.5 py-0.5">.env</code> file
          in the project folder using <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.example</code>,
          add your project URL and anon key, then restart the dev server.
        </p>
        <div className="mt-6 rounded-lg bg-slate-900 p-4 font-mono text-sm leading-6 text-teal-100">
          <p>VITE_SUPABASE_URL=...</p>
          <p>VITE_SUPABASE_ANON_KEY=...</p>
        </div>
      </section>
    </main>
  );
}
