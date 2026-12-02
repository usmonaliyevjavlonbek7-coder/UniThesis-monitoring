import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from './store/AppContext.jsx';
import Header from './components/layout/Header.jsx';
import Sidebar, { navItems } from './components/layout/Sidebar.jsx';
import { Toaster } from './components/ui/Overlay.jsx';
import Dashboard from './components/pages/Dashboard.jsx';
import Topics from './components/pages/Topics.jsx';
import Monitoring from './components/pages/Monitoring.jsx';
import Supervisors from './components/pages/Supervisors.jsx';
import Reports from './components/pages/Reports.jsx';
import StudentDrawer from './components/pages/StudentDrawer.jsx';

const PAGES = { dashboard: Dashboard, topics: Topics, monitoring: Monitoring, supervisors: Supervisors, reports: Reports };
const fromHash = () => {
  const key = window.location.hash.replace('#/', '');
  return PAGES[key] ? key : 'dashboard';
};

export default function App() {
  const { role, prefs } = useApp();
  const [route, setRoute] = useState(() => ({ page: fromHash(), params: {}, nonce: 0 }));
  const [menu, setMenu] = useState(false);
  const [studentId, setStudentId] = useState(null);
  const allowed = navItems(role).some((n) => n.key === route.page);
  const page = allowed ? route.page : 'dashboard';
  const Page = PAGES[page];

  const go = useCallback((next, params = {}) => {
    setRoute((r) => ({ page: next, params, nonce: r.nonce + 1 }));
    setMenu(false);
    window.location.hash = `/${next}`;
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onHash = () => setRoute((r) => (r.page === fromHash() ? r : { page: fromHash(), params: {}, nonce: r.nonce + 1 }));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Rol yoki foydalanuvchi almashganda ochiq panel yopiladi va filtrlar tozalanadi.
  const onRoleChange = (nextRole) => {
    setStudentId(null);
    const stays = navItems(nextRole).some((n) => n.key === page);
    go(stays ? page : 'dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar page={page} go={go} open={menu} onClose={() => setMenu(false)} />
      <div className="app-main min-w-0 lg:pl-64">
        <Header onMenu={() => setMenu(true)} go={go} openStudent={setStudentId} onRoleChange={onRoleChange} />
        <main className="anim-fade mx-auto max-w-[1600px] p-3 sm:p-6" key={`${page}-${route.nonce}-${role}-${prefs.studentId}-${prefs.supervisorId}`}>
          <Page go={go} params={route.params} openStudent={setStudentId} />
        </main>
      </div>
      {studentId && <StudentDrawer key={studentId} studentId={studentId} onClose={() => setStudentId(null)} />}
      <Toaster />
    </div>
  );
}
