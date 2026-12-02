import React, { useState } from 'react';
import { LayoutGrid, Mail, Settings2, Table2 } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { setQuota } from '../../store/actions.js';
import { average, matches, shortName, supervisorLoad } from '../../utils/helpers.js';
import { Avatar, Badge, Button, Capacity, Card, EmptyState, Field, Input, PageHeader, ProgressBar, SearchInput, Select, Tabs } from '../ui/index.jsx';
import { Modal } from '../ui/Overlay.jsx';

function SupervisorModal({ sv, onClose, openStudent }) {
  const { data, role, supervisor, student, run } = useApp();
  const [quota, setValue] = useState(sv.quota);
  const students = data.students.filter((s) => s.supervisorId === sv.id);
  const canSee = (s) => role === 'admin' || (role === 'supervisor' && sv.id === supervisor.id) || (role === 'student' && s.id === student.id);
  const free = data.topics.filter((t) => t.supervisorId === sv.id && t.status === 'free');
  return (
    <Modal wide title={sv.name} subtitle={`${sv.degree} · ${sv.title} · ${sv.university}, ${sv.department}`} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <p className="flex items-center gap-2"><Mail size={15} />{sv.email}</p>
        <Capacity load={students.length} quota={sv.quota} />
        {role === 'admin' && (
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); run(setQuota, { supervisorId: sv.id, quota }); }}>
            <div className="flex-1"><Field label="Talabalar kvotasi (1–15)"><Input type="number" min="1" max="15" value={quota} onChange={(e) => setValue(e.target.value)} /></Field></div>
            <Button type="submit">Saqlash</Button>
          </form>
        )}
        {(role === 'admin' || (role === 'supervisor' && sv.id === supervisor.id)) && (
          <div>
            <h3 className="mb-2 font-bold">Biriktirilgan talabalar ({students.length})</h3>
            {!students.length && <p className="text-slate-500">Hozircha talaba biriktirilmagan.</p>}
            {students.filter(canSee).map((s) => (
              <button key={s.id} type="button" onClick={() => { onClose(); openStudent(s.id); }} className="flex w-full justify-between rounded-lg px-2 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"><span>{s.name}</span><b>{s.progress}%</b></button>
            ))}
          </div>
        )}
        <div>
          <h3 className="mb-2 font-bold">Bo‘sh mavzular ({free.length})</h3>
          {!free.length && <p className="text-slate-500">Bo‘sh mavzu yo‘q.</p>}
          <ul className="list-disc space-y-1 pl-5">{free.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
        </div>
      </div>
    </Modal>
  );
}

export default function Supervisors({ params, openStudent }) {
  const { data } = useApp();
  const [query, setQuery] = useState(params.query || '');
  const [university, setUniversity] = useState('all');
  const [view, setView] = useState('cards');
  const [selected, setSelected] = useState(null);
  const rows = data.supervisors
    .filter((s) => (university === 'all' || s.university === university) && matches(query, s.name, s.department, s.specialization, s.title, s.degree))
    .map((s) => {
      const students = data.students.filter((x) => x.supervisorId === s.id);
      return { ...s, load: supervisorLoad(data, s.id), avg: average(students.map((x) => x.progress)) };
    });
  const details = (s) => <Button size="sm" variant="secondary" icon={Settings2} onClick={() => setSelected(s.id)}>Batafsil</Button>;

  return (
    <div className="space-y-5">
      <PageHeader title="Ilmiy rahbarlar yuklamasi" text="Rahbarlar ma’lumotnomasi, kvota bandligi va talabalarning o‘rtacha ko‘rsatkichi.">
        <Tabs value={view} onChange={setView} items={[
          ['cards', <span key="c" className="flex items-center gap-1.5"><LayoutGrid size={15} />Kartalar</span>],
          ['table', <span key="t" className="flex items-center gap-1.5"><Table2 size={15} />Jadval</span>],
        ]} />
      </PageHeader>
      <Card className="grid gap-3 p-4 sm:grid-cols-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Ism, kafedra yoki mutaxassislik" />
        <Select label="OTM" value={university} onChange={(e) => setUniversity(e.target.value)} options={[['all', 'Barcha OTMlar'], ...[...new Set(data.supervisors.map((s) => s.university))].map((u) => [u, u])]} />
      </Card>
      {!rows.length ? <Card><EmptyState title="Rahbar topilmadi" action={<Button variant="secondary" onClick={() => { setQuery(''); setUniversity('all'); }}>Filtrlarni tozalash</Button>} /></Card>
        : view === 'cards' ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {rows.map((s) => (
              <Card key={s.id} className="flex flex-col gap-4 p-5 transition hover:shadow-md">
                <div className="flex gap-3">
                  <Avatar name={s.name} size="lg" />
                  <div><h2 className="font-bold leading-snug">{s.name}</h2><div className="mt-1 flex flex-wrap gap-1.5"><Badge tone="indigo">{s.degree}</Badge><Badge>{s.title}</Badge><Badge>{s.university}</Badge></div></div>
                </div>
                <div className="text-sm"><p className="font-semibold">{s.department}</p><p className="text-slate-500">{s.specialization}</p></div>
                <div className="mt-auto space-y-3">
                  <div><p className="mb-1 text-xs text-slate-500">Joriy yuklama</p><Capacity load={s.load} quota={s.quota} /></div>
                  <div><p className="mb-1 flex justify-between text-xs text-slate-500"><span>Talabalarning o‘rtacha ko‘rsatkichi</span><b>{s.load ? `${s.avg}%` : '—'}</b></p><ProgressBar value={s.avg} /></div>
                  <div className="flex justify-end">{details(s)}</div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800/60"><tr>{['Ilmiy rahbar', 'Daraja va unvon', 'Kafedra', 'Yuklama', 'O‘rtacha', ''].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-bold">{shortName(s.name)}</td>
                    <td className="px-4 py-3">{s.degree}, {s.title}</td>
                    <td className="px-4 py-3">{s.university}, {s.department}</td>
                    <td className="w-40 px-4 py-3"><Capacity load={s.load} quota={s.quota} /></td>
                    <td className="px-4 py-3 font-bold">{s.load ? `${s.avg}%` : '—'}</td>
                    <td className="px-4 py-3">{details(s)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      {selected && <SupervisorModal sv={data.supervisors.find((s) => s.id === selected)} openStudent={openStudent} onClose={() => setSelected(null)} />}
    </div>
  );
}
