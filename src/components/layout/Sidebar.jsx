import React, { useState } from 'react';
import { ChartColumn, FileSpreadsheet, GraduationCap, LayoutDashboard, Library, RotateCcw, Users, X } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { ConfirmDialog } from '../ui/Overlay.jsx';
import { cx } from '../ui/index.jsx';

export const navItems = (role) => [
  { key: 'dashboard', label: 'Boshqaruv paneli', icon: LayoutDashboard },
  { key: 'topics', label: 'Mavzular va taqsimot', icon: Library },
  { key: 'monitoring', label: role === 'student' ? 'Mening ishim' : 'Monitoring', icon: ChartColumn },
  { key: 'supervisors', label: 'Ilmiy rahbarlar', icon: Users },
  ...(role === 'student' ? [] : [{ key: 'reports', label: 'Hisobotlar va eksport', icon: FileSpreadsheet }]),
];

export default function Sidebar({ page, go, open, onClose }) {
  const { role, resetData, data } = useApp();
  const [confirm, setConfirm] = useState(false);
  const pending = data.applications.filter((a) => a.status === 'pending').length;

  return (
    <>
      {open && <div className="no-print anim-fade fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={onClose} />}
      <aside className={cx('no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-300 transition-all duration-200 dark:border-r dark:border-slate-800', open ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0')}>
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="rounded-xl bg-indigo-600 p-2 text-white"><GraduationCap size={22} /></span>
          <div className="flex-1">
            <p className="font-extrabold leading-tight text-white">UniThesis</p>
            <p className="text-xs text-slate-400">BMI va dissertatsiya portali</p>
          </div>
          <button type="button" className="lg:hidden" onClick={onClose} aria-label="Menyuni yopish"><X size={20} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Asosiy menyu">
          {navItems(role).map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" onClick={() => go(key)} aria-current={page === key ? 'page' : undefined}
              className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition', page === key ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white')}>
              <Icon size={18} aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {key === 'topics' && role === 'admin' && pending > 0 && <span className="rounded-full bg-amber-400 px-2 text-xs font-bold text-slate-900" title="Kutilayotgan arizalar">{pending}</span>}
            </button>
          ))}
        </nav>
        <div className="space-y-3 border-t border-slate-800 p-4">
          <button type="button" onClick={() => setConfirm(true)} className="flex w-full items-start gap-2 rounded-lg border border-slate-700 px-3 py-2 text-left text-xs font-semibold hover:bg-slate-800">
            <RotateCcw size={14} className="mt-0.5 shrink-0" /> Ma’lumotlarni asl holiga qaytarish
          </button>
          <p className="text-xs leading-relaxed text-slate-500">Demo rejim. Ismlar va ma’lumotlar namunaviy.</p>
        </div>
      </aside>
      {confirm && (
        <ConfirmDialog title="Ma’lumotlarni asl holiga qaytarasizmi?" confirmText="Qaytarish" onClose={() => setConfirm(false)}
          text="Kiritilgan barcha o‘zgarishlar, arizalar, izohlar va yuklangan hujjatlar ro‘yxati o‘chiriladi."
          onConfirm={() => { resetData(); onClose(); go('dashboard'); }} />
      )}
    </>
  );
}
