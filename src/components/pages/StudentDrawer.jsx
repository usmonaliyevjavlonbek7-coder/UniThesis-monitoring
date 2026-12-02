import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { STAGES, DEGREE_TYPES, MIN_ORIGINALITY } from '../../data/mockData.js';
import { currentStageIndex, formatDate, isCompleted, STAGE_STATUS, STUDENT_STATUS, studentStatus } from '../../utils/helpers.js';
import { Badge, Button, ProgressBar, StatusBadge, Tabs, cx, progressColor } from '../ui/index.jsx';
import { Drawer } from '../ui/Overlay.jsx';
import Documents from './Documents.jsx';
import ReviewPanel from './ReviewPanel.jsx';

function Timeline({ student }) {
  const current = isCompleted(student) ? -1 : currentStageIndex(student);
  return (
    <ol>
      {student.stages.map((s, i) => (
        <li key={s.key} className="relative flex gap-3 pb-5 last:pb-0">
          {i < STAGES.length - 1 && <span className={cx('absolute bottom-0 left-4 top-8 w-0.5', s.status === 'approved' ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-700')} />}
          <span className={cx('relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold', s.status === 'approved' ? 'bg-emerald-500 text-white' : i === current ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950' : 'bg-slate-100 text-slate-500 dark:bg-slate-800')}>
            {s.status === 'approved' ? <Check size={16} /> : i + 1}
          </span>
          <div className="flex flex-1 flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{STAGES[i].title}</p>
              <p className="text-xs text-slate-500">{s.approvedAt ? `Tasdiqlangan sana: ${formatDate(s.approvedAt)}` : `Muddat: ${formatDate(s.deadline)}`}</p>
            </div>
            <StatusBadge map={STAGE_STATUS} value={s.status} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function StudentDrawer({ studentId, onClose }) {
  const { data, role, supervisor } = useApp();
  const [tab, setTab] = useState('stages');
  const student = data.students.find((s) => s.id === studentId);
  if (!student) return null;
  const topic = data.topics.find((t) => t.id === student.topicId);
  const sv = data.supervisors.find((s) => s.id === student.supervisorId);
  const canReview = role === 'supervisor' && student.supervisorId === supervisor.id;
  const min = MIN_ORIGINALITY[student.type];

  return (
    <Drawer title={student.name} subtitle={`${DEGREE_TYPES[student.type]} · ${student.university} · ${student.group}`} onClose={onClose}>
      <div className="space-y-5">
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="flex flex-wrap gap-2">
            <StatusBadge map={STUDENT_STATUS} value={studentStatus(student)} />
            {student.originality !== null && <Badge tone={student.originality >= min ? 'emerald' : 'red'}>Originallik: {student.originality}%</Badge>}
          </div>
          <p className="font-bold">{topic?.title || 'Mavzu hali tanlanmagan'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Ilmiy rahbar: {sv?.name || 'biriktirilmagan'}</p>
          <div className="flex items-center gap-3"><ProgressBar value={student.progress} color={progressColor(student.progress)} /><b className="text-sm tabular-nums">{student.progress}%</b></div>
        </div>
        <Tabs value={tab} onChange={setTab} items={[['stages', 'Bosqichlar'], ['documents', `Hujjatlar (${student.documents.length})`], ['review', canReview ? 'Rahbar paneli' : `Rahbar xulosalari (${student.comments.length})`]]} />
        {tab === 'stages' && <Timeline student={student} />}
        {tab === 'documents' && <Documents student={student} />}
        {tab === 'review' && <ReviewPanel student={student} canReview={canReview} />}
      </div>
    </Drawer>
  );
}
