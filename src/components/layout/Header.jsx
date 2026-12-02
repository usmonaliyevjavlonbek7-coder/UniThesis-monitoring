import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, ChevronDown, Menu, Moon, Sun, UserRound } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { markNotifications } from '../../store/actions.js';
import { Avatar, Button, EmptyState, SearchInput, Select, Tabs, cx } from '../ui/index.jsx';
import { formatDateTime, matches, shortName } from '../../utils/helpers.js';

function useDismiss(close) {
  const ref = useRef(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const down = (e) => ref.current && !ref.current.contains(e.target) && closeRef.current();
    const key = (e) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, []);
  return ref;
}

const PANEL = 'anim-pop absolute z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900';

function GlobalSearch({ go, openStudent }) {
  const { data, visibleStudents, role } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useDismiss(() => setOpen(false));

  const groups = !query.trim() ? [] : [
    ['Talabalar', visibleStudents.filter((s) => matches(query, s.name, s.group)).slice(0, 5)
      .map((s) => ({ id: s.id, title: s.name, text: s.group, act: () => openStudent(s.id) }))],
    ['Mavzular', data.topics.filter((t) => matches(query, t.title, t.category)).slice(0, 5)
      .map((t) => ({ id: t.id, title: t.title, text: t.category, act: () => go('topics', { query: t.title }) }))],
    ['Ilmiy rahbarlar', data.supervisors.filter((s) => matches(query, s.name, s.specialization, s.university)).slice(0, 4)
      .map((s) => ({ id: s.id, title: s.name, text: `${s.title}, ${s.university}`, act: () => go('supervisors', { query: s.name }) }))],
  ].filter(([, list]) => list.length);

  return (
    <div ref={ref} className="relative w-full" onFocus={() => setOpen(true)}>
      <SearchInput value={query} onChange={(v) => { setQuery(v); setOpen(true); }} placeholder={role === 'student' ? 'Mavzu yoki rahbarni qidirish…' : 'Talaba, mavzu yoki rahbarni qidirish…'} />
      {open && query.trim() && (
        <div className={cx(PANEL, 'left-0 right-0 p-2')}>
          {!groups.length && <p className="p-3 text-sm text-slate-500">“{query}” bo‘yicha hech narsa topilmadi.</p>}
          {groups.map(([title, list]) => (
            <div key={title}>
              <p className="px-2 py-1 text-xs font-bold text-slate-400">{title}</p>
              {list.map((item) => (
                <button key={item.id} type="button" className="block w-full rounded-lg px-2 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                  onClick={() => { item.act(); setQuery(''); setOpen(false); }}>
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block text-xs text-slate-500">{item.text}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications({ go, openStudent }) {
  const { data, me, role, run } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(() => setOpen(false));
  const list = data.notifications.filter((n) => n.to === me.key);
  const unread = list.filter((n) => !n.read).length;

  const select = (n) => {
    if (!n.read) run(markNotifications, { to: me.key, id: n.id });
    setOpen(false);
    if (role === 'admin' && data.applications.some((a) => a.studentId === n.studentId && a.status === 'pending')) go('topics', { tab: 'applications' });
    else if (n.studentId && (role !== 'supervisor' || data.students.some((s) => s.id === n.studentId && s.supervisorId === me.key))) openStudent(n.studentId);
  };

  return (
    <div ref={ref} className="sm:relative">
      <Button variant="ghost" onClick={() => setOpen((v) => !v)} aria-label={`Bildirishnomalar, o‘qilmagan: ${unread}`} aria-expanded={open} className="relative !px-2">
        <Bell size={20} />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </Button>
      {open && (
        <div className={cx(PANEL, 'left-3 right-3 sm:left-auto sm:right-0 sm:w-96')}>
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <p className="font-bold">Bildirishnomalar</p>
            {unread > 0 && <Button variant="ghost" size="sm" icon={CheckCheck} onClick={() => run(markNotifications, { to: me.key })}>Barchasi o‘qildi</Button>}
          </div>
          {!list.length && <EmptyState icon={Bell} title="Bildirishnomalar yo‘q" />}
          {list.slice(0, 20).map((n) => (
            <button key={n.id} type="button" onClick={() => select(n)} className="flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
              <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-indigo-500')} />
              <span>
                <span className={cx('block text-sm', !n.read && 'font-semibold')}>{n.text}</span>
                <span className="text-xs text-slate-500">{formatDateTime(n.at)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ go, openStudent }) {
  const { me, role, student, prefs, updatePrefs, toast } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(() => setOpen(false));
  const profile = () => {
    setOpen(false);
    if (role === 'student') openStudent(student.id);
    else if (role === 'supervisor') go('supervisors', { query: me.name });
    else go('dashboard');
  };
  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Foydalanuvchi menyusi" aria-expanded={open} className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
        <Avatar name={me.name} />
        <span className="hidden text-left xl:block">
          <span className="block text-sm font-bold leading-tight">{shortName(me.name)}</span>
          <span className="block text-xs text-slate-500">{me.subtitle}</span>
        </span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className={cx(PANEL, 'right-3 w-64 p-2 sm:right-0')}>
          <div className="border-b border-slate-200 px-2 pb-2 dark:border-slate-700">
            <p className="text-sm font-bold">{me.name}</p>
            <p className="text-xs text-slate-500">{me.subtitle}</p>
          </div>
          <Button variant="ghost" icon={UserRound} className="mt-2 w-full !justify-start" onClick={profile}>
            {role === 'student' ? 'Mening ishim' : role === 'supervisor' ? 'Mening yuklamam' : 'Kafedra ko‘rsatkichlari'}
          </Button>
          <Button variant="ghost" icon={prefs.dark ? Sun : Moon} className="w-full !justify-start"
            onClick={() => { updatePrefs({ dark: !prefs.dark }); toast(prefs.dark ? 'Yorug‘ mavzu yoqildi.' : 'Qorong‘i mavzu yoqildi.', 'info'); }}>
            {prefs.dark ? 'Yorug‘ mavzu' : 'Qorong‘i mavzu'}
          </Button>
        </div>
      )}
    </div>
  );
}

export const ROLES = [['admin', 'Kafedra mudiri'], ['supervisor', 'Ilmiy rahbar'], ['student', 'Talaba / Magistrant']];

export default function Header({ onMenu, go, openStudent, onRoleChange }) {
  const { data, prefs, role, updatePrefs, toast } = useApp();
  return (
    <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="relative flex items-center gap-2 px-3 py-2.5 sm:px-6">
        <Button variant="ghost" className="!px-2 lg:hidden" onClick={onMenu} aria-label="Menyuni ochish"><Menu size={20} /></Button>
        <div className="min-w-0 max-w-xl flex-1"><GlobalSearch go={go} openStudent={openStudent} /></div>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" className="!hidden !px-2 sm:!inline-flex" onClick={() => updatePrefs({ dark: !prefs.dark })} aria-label={prefs.dark ? 'Yorug‘ mavzuga o‘tish' : 'Qorong‘i mavzuga o‘tish'}>
            {prefs.dark ? <Sun size={20} /> : <Moon size={20} />}
          </Button>
          <Notifications go={go} openStudent={openStudent} />
          <ProfileMenu go={go} openStudent={openStudent} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-indigo-50/60 px-3 py-2 dark:border-slate-800 dark:bg-indigo-950/30 sm:px-6">
        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Rolni almashtirish (Demo rejim)</span>
        <Tabs items={ROLES} value={role} onChange={(value) => {
          if (value === role) return;
          updatePrefs({ role: value });
          onRoleChange(value);
          toast(`Rol almashtirildi: ${ROLES.find((r) => r[0] === value)[1]}.`, 'info');
        }} />
        {role === 'supervisor' && (
          <Select label="Ilmiy rahbarni tanlash" className="!w-full sm:!w-72" value={prefs.supervisorId} onChange={(e) => { updatePrefs({ supervisorId: e.target.value }); onRoleChange(role); }}
            options={data.supervisors.map((s) => [s.id, `${shortName(s.name)} (${s.university})`])} />
        )}
        {role === 'student' && (
          <Select label="Talabani tanlash" className="!w-full sm:!w-80" value={prefs.studentId} onChange={(e) => { updatePrefs({ studentId: e.target.value }); onRoleChange(role); }}
            options={data.students.map((s) => [s.id, `${shortName(s.name)} — ${s.type === 'master' ? 'magistrant' : 'bakalavr'}${s.topicId ? '' : ' (mavzusiz)'}`])} />
        )}
      </div>
    </header>
  );
}
