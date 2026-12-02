import React, { useEffect, useState } from 'react';
import { CalendarCheck, CircleCheck, MessageSquare, RotateCcw, Save } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { STAGES, MIN_ORIGINALITY } from '../../data/mockData.js';
import { addComment, approveStage, requestRevision, setDeadline, updateMetrics } from '../../store/actions.js';
import { currentStageIndex, formatDateTime, isCompleted, STAGE_STATUS } from '../../utils/helpers.js';
import { Badge, Button, EmptyState, Field, Input, StatusBadge, Textarea } from '../ui/index.jsx';

const KINDS = { approve: ['Tasdiq', 'emerald'], revision: ['Qayta ishlash', 'orange'], comment: ['Izoh', 'indigo'] };
const toDateInput = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function Controls({ student }) {
  const { run } = useApp();
  const done = isCompleted(student);
  const stage = student.stages[currentStageIndex(student)];
  const [progress, setProgress] = useState(student.progress);
  const [originality, setOriginality] = useState(student.originality ?? '');
  const [comment, setComment] = useState('');
  const [date, setDate] = useState(toDateInput(stage.deadline));
  useEffect(() => { setProgress(student.progress); setOriginality(student.originality ?? ''); }, [student.progress, student.originality]);
  useEffect(() => { setDate(toDateInput(stage.deadline)); }, [stage.deadline]);

  const act = (action) => run(action, { studentId: student.id, comment }) && setComment('');

  return (
    <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900 dark:bg-indigo-950/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{done ? 'Barcha bosqichlar tasdiqlangan' : `Joriy bosqich: ${STAGES[currentStageIndex(student)].title}`}</p>
        <StatusBadge map={STAGE_STATUS} value={stage.status} />
      </div>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(updateMetrics, { studentId: student.id, progress, originality }); }}>
        <Field label={`Bajarilish darajasi: ${progress}%`}><input type="range" min="0" max="100" disabled={done} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-indigo-600" /></Field>
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[12rem] flex-1"><Field label={`Originallik (%) — talab: ${MIN_ORIGINALITY[student.type]}% dan yuqori yoki teng`}><Input type="number" min="0" max="100" value={originality} onChange={(e) => setOriginality(e.target.value)} placeholder="Masalan: 84" /></Field></div>
          <Button type="submit" variant="secondary" icon={Save}>Ko‘rsatkichlarni saqlash</Button>
        </div>
      </form>
      {!done && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[10rem] flex-1"><Field label="Joriy bosqich muddati"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field></div>
          <Button variant="secondary" icon={CalendarCheck} onClick={() => run(setDeadline, { studentId: student.id, date })}>Muddatni saqlash</Button>
        </div>
      )}
      <Field label="Rahbar izohi" hint="Qayta ishlashga yuborishda izoh majburiy."><Textarea rows={3} maxLength={800} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Xulosa yoki ko‘rsatmalaringizni yozing…" /></Field>
      <div className="flex flex-wrap gap-2">
        {!done && <Button variant="success" icon={CircleCheck} disabled={stage.status === 'revision'} onClick={() => act(approveStage)}>Bosqichni tasdiqlash</Button>}
        {!done && <Button variant="warning" icon={RotateCcw} disabled={stage.status === 'revision'} onClick={() => act(requestRevision)}>Qayta ishlashga yuborish</Button>}
        <Button variant="secondary" icon={MessageSquare} onClick={() => act(addComment)}>Izoh qoldirish</Button>
      </div>
      {stage.status === 'revision' && <p className="text-xs text-slate-500">Talaba qayta ishlangan versiyani yuklagach, tasdiqlash tugmasi faollashadi.</p>}
    </div>
  );
}

export default function ReviewPanel({ student, canReview }) {
  const { role } = useApp();
  return (
    <div className="space-y-4">
      {canReview && student.topicId && <Controls key={student.id} student={student} />}
      {!canReview && role !== 'student' && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500 dark:bg-slate-800">Bosqichlarni baholash faqat talabaning ilmiy rahbariga ruxsat etilgan. Sinash uchun “Ilmiy rahbar” rolini tanlang.</p>}
      <h3 className="font-bold">Izohlar tarixi</h3>
      {!student.comments.length && <EmptyState icon={MessageSquare} title="Hozircha izoh yo‘q" />}
      <ul className="space-y-2">
        {student.comments.map((c) => (
          <li key={c.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">{c.author}</p>
              <Badge tone={KINDS[c.kind][1]}>{KINDS[c.kind][0]}</Badge>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm">{c.text}</p>
            <p className="mt-1 text-xs text-slate-500">{STAGES.find((s) => s.key === c.stageKey).title} · {formatDateTime(c.at)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
