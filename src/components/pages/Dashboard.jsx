import React, { useState } from 'react';
import { TriangleAlert, ArrowRight, CircleCheck, FileUp, Gauge, MessageSquare, Pencil, RotateCcw, Send, Users, CalendarClock, ShieldCheck } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { STAGES, MIN_ORIGINALITY } from '../../data/mockData.js';
import { average, currentStageIndex, daysUntil, formatDate, formatDateTime, isCompleted, isOverdue, shortName, supervisorLoad, STUDENT_STATUS, studentStatus } from '../../utils/helpers.js';
import { Badge, Button, Capacity, Card, EmptyState, PageHeader, ProgressBar, Tabs, cx } from '../ui/index.jsx';

const ACTIVITY = {
  upload: [FileUp, 'text-indigo-500'], approve: [CircleCheck, 'text-emerald-500'], revision: [RotateCcw, 'text-amber-500'],
  application: [Send, 'text-sky-500'], comment: [MessageSquare, 'text-violet-500'], edit: [Pencil, 'text-slate-400'],
};

export const deadlineBadge = (days) =>
  days < 0 ? <Badge tone="red">{-days} kun kechikdi</Badge>
    : days === 0 ? <Badge tone="amber">Bugun</Badge>
      : <Badge tone={days <= 7 ? 'amber' : 'slate'}>{days} kun qoldi</Badge>;

function Kpi({ title, value, note, icon: Icon, tone, onClick }) {
  return (
    <button type="button" onClick={onClick} className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{title}</span>
        <span className={cx('rounded-lg p-2', tone)}><Icon size={18} aria-hidden="true" /></span>
      </span>
      <span className="mt-1 block text-3xl font-extrabold tabular-nums">{value}</span>
      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{note}</span>
    </button>
  );
}

export default function Dashboard({ go, openStudent }) {
  const { data, role, visibleStudents: list, student, me } = useApp();
  const [degree, setDegree] = useState('all');
  const bachelors = list.filter((s) => s.type === 'bachelor').length;
  const approved = list.filter((s) => s.topicId).length;
  const overdue = list.filter(isOverdue).length;
  const percent = list.length ? Math.round((approved / list.length) * 100) : 0;
  const own = role === 'student';

  const chartStudents = list.filter((s) => degree === 'all' || s.type === degree);
  const columns = [
    ...STAGES.map((stage, i) => ({ key: stage.key, title: stage.title, count: chartStudents.filter((s) => !isCompleted(s) && currentStageIndex(s) === i).length })),
    { key: 'done', title: 'Yakunlangan', count: chartStudents.filter(isCompleted).length },
  ];
  const max = Math.max(1, ...columns.map((c) => c.count));

  const deadlines = list.filter((s) => !isCompleted(s))
    .map((s) => ({ s, stage: STAGES[currentStageIndex(s)], iso: s.stages[currentStageIndex(s)].deadline }))
    .sort((a, b) => new Date(a.iso) - new Date(b.iso)).slice(0, 7);

  const ids = new Set(list.map((s) => s.id));
  const feed = data.activities.filter((a) => role === 'admin' || ids.has(a.studentId)).slice(0, 8);

  const kpis = own ? [
    { title: 'Umumiy bajarilish', value: `${student.progress}%`, note: STUDENT_STATUS[studentStatus(student)].label, icon: Gauge, tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950' },
    { title: 'Joriy bosqich', value: isCompleted(student) ? '7/7' : `${currentStageIndex(student) + 1}/7`, note: isCompleted(student) ? 'Barcha bosqichlar tasdiqlangan' : STAGES[currentStageIndex(student)].title, icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950' },
    { title: 'Joriy muddatgacha', value: isCompleted(student) ? '—' : `${daysUntil(student.stages[currentStageIndex(student)].deadline)} kun`, note: isCompleted(student) ? 'Yakunlangan' : formatDate(student.stages[currentStageIndex(student)].deadline), icon: CalendarClock, tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950' },
    { title: 'Originallik', value: student.originality === null ? '—' : `${student.originality}%`, note: `Talab: kamida ${MIN_ORIGINALITY[student.type]}%`, icon: ShieldCheck, tone: 'bg-sky-50 text-sky-600 dark:bg-sky-950' },
  ] : [
    { title: 'Jami talabalar', value: list.length, note: `Bakalavr: ${bachelors} · Magistratura: ${list.length - bachelors}`, icon: Users, tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950' },
    { title: 'Tasdiqlangan mavzular', value: `${percent}%`, note: `${list.length} talabadan ${approved} nafariga mavzu biriktirilgan`, icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950' },
    { title: 'O‘rtacha bajarilish', value: `${average(list.map((s) => s.progress))}%`, note: 'Barcha ishlar bo‘yicha', icon: Gauge, tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950' },
    { title: 'Kechikayotgan ishlar', value: overdue, note: 'Joriy bosqich muddati o‘tgan', icon: TriangleAlert, tone: 'bg-red-50 text-red-600 dark:bg-red-950', params: { status: 'overdue' } },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Boshqaruv paneli" text={`Assalomu alaykum, ${shortName(me.name)}. ${own ? 'Ishingizning joriy holati.' : role === 'supervisor' ? 'Sizga biriktirilgan ishlar holati.' : 'BMI va magistrlik dissertatsiyalarining umumiy holati.'}`}>
        {own && <Button icon={ArrowRight} onClick={() => openStudent(student.id)}>Ishimni ochish</Button>}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ params, ...k }) => <Kpi key={k.title} {...k} onClick={() => (own ? openStudent(student.id) : go('monitoring', params))} />)}
      </div>

      {!own && (
        <div className="grid gap-5 xl:grid-cols-5">
          <Card className="p-5 xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold">Bosqichlar bo‘yicha taqsimot</h2>
                <p className="text-xs text-slate-500">Talabalar joriy bosqichi bo‘yicha. Ro‘yxatni ko‘rish uchun qatorni bosing.</p>
              </div>
              <Tabs value={degree} onChange={setDegree} items={[['all', 'Barchasi'], ['bachelor', 'Bakalavr'], ['master', 'Magistratura']]} />
            </div>
            <div className="mt-4 space-y-1">
              {columns.map((c) => (
                <button key={c.key} type="button" onClick={() => go('monitoring', { stage: c.key, type: degree })}
                  className="grid w-full grid-cols-[7.5rem_1fr_2rem] items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
                  <span className="text-xs font-semibold sm:text-sm">{c.title}</span>
                  <span className="h-4 rounded bg-slate-100 dark:bg-slate-800">
                    <span className={cx('block h-full rounded transition-all duration-500', c.key === 'done' ? 'bg-emerald-500' : 'bg-indigo-500')} style={{ width: `${(c.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-sm font-bold tabular-nums">{c.count}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5 xl:col-span-2">
            <h2 className="font-bold">{role === 'admin' ? 'Ilmiy rahbarlar yuklamasi' : 'Mening yuklamam'}</h2>
            <p className="text-xs text-slate-500">Biriktirilgan talabalar soni va kvota</p>
            <div className="mt-4 space-y-4">
              {data.supervisors.filter((s) => role === 'admin' || s.id === me.key).map((s) => (
                <button key={s.id} type="button" className="block w-full text-left" onClick={() => go('supervisors', { query: s.name })}>
                  <span className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span className="font-semibold">{shortName(s.name)}</span>
                    <span className="text-xs text-slate-500">{s.university}</span>
                  </span>
                  <Capacity load={supervisorLoad(data, s.id)} quota={s.quota} />
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-bold">So‘nggi faoliyat</h2>
          {!feed.length && <EmptyState title="Hozircha faoliyat yo‘q" text="Arizalar, yuklamalar va tasdiqlar shu yerda ko‘rinadi." />}
          <ol className="mt-3">
            {feed.map((a) => {
              const [Icon, color] = ACTIVITY[a.type] || ACTIVITY.edit;
              return (
                <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
                  <span className="rounded-full bg-slate-100 p-1.5 dark:bg-slate-800"><Icon size={14} className={color} aria-hidden="true" /></span>
                  <div className="min-w-0 self-start">
                    <p className="text-sm">{a.text}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(a.at)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold">Yaqin va o‘tib ketgan muddatlar</h2>
          <p className="text-xs text-slate-500">Himoya bosqichi muddatlari ham shu ro‘yxatda ko‘rsatiladi</p>
          {!deadlines.length && <EmptyState icon={CalendarClock} title="Kutilayotgan muddat yo‘q" />}
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {deadlines.map(({ s, stage, iso }) => (
              <li key={s.id}>
                <button type="button" onClick={() => openStudent(s.id)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:opacity-70">
                  <span>
                    <span className="block text-sm font-semibold">{shortName(s.name)}</span>
                    <span className="block text-xs text-slate-500">{stage.title} · {formatDate(iso)}</span>
                  </span>
                  {deadlineBadge(daysUntil(iso))}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {own && (
        <Card className="p-5">
          <div className="mb-2 flex justify-between text-sm font-semibold"><span>{data.topics.find((t) => t.id === student.topicId)?.title || 'Sizga hali mavzu biriktirilmagan'}</span><span>{student.progress}%</span></div>
          <ProgressBar value={student.progress} />
          {!student.topicId && <Button className="mt-4" onClick={() => go('topics')}>Mavzu tanlash</Button>}
        </Card>
      )}
    </div>
  );
}
