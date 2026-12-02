import React, { useEffect, useRef, useState } from 'react';
import { FileText, FlaskConical, Upload, CloudUpload } from 'lucide-react';
import { useApp } from '../../store/AppContext.jsx';
import { STAGES } from '../../data/mockData.js';
import { uploadDocument } from '../../store/actions.js';
import { currentStageIndex, formatDateTime, formatSize, isCompleted } from '../../utils/helpers.js';
import { Badge, Button, EmptyState, Field, ProgressBar, Textarea, cx } from '../ui/index.jsx';

function Uploader({ student }) {
  const { run, toast } = useApp();
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [percent, setPercent] = useState(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);
  const timer = useRef(null);
  const stage = STAGES[currentStageIndex(student)];
  const busy = percent !== null;
  useEffect(() => () => clearInterval(timer.current), []);

  const pick = (f) => {
    if (!f) return;
    if (!/\.(docx|pdf)$/i.test(f.name)) return toast('Faqat .docx yoki .pdf formatidagi fayl qabul qilinadi.', 'error');
    if (!f.size) return toast('Tanlangan fayl bo‘sh.', 'error');
    if (f.size > 20 * 1048576) return toast('Fayl hajmi 20 MB dan oshmasligi kerak.', 'error');
    setFile({ name: f.name, size: f.size });
  };

  const send = () => {
    let value = 0;
    setPercent(0);
    timer.current = setInterval(() => {
      value += 20;
      setPercent(value);
      if (value < 100) return;
      clearInterval(timer.current);
      if (run(uploadDocument, { studentId: student.id, fileName: file.name, size: file.size, note })) {
        setFile(null);
        setNote('');
      }
      setPercent(null);
    }, 180);
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="font-bold">“{stage.title}” bosqichi uchun hujjat yuklash</p>
      <button type="button" disabled={busy} onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) pick(e.dataTransfer.files[0]); }}
        className={cx('flex w-full flex-col items-center gap-1 rounded-lg border-2 border-dashed p-5 text-center transition', dragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-300 hover:border-indigo-400 dark:border-slate-700')}>
        <CloudUpload size={26} className="text-indigo-500" />
        <span className="break-all text-sm font-semibold">{file ? `${file.name} (${formatSize(file.size)})` : 'Faylni tanlang yoki shu yerga tashlang'}</span>
        <span className="text-xs text-slate-500">.docx yoki .pdf, 20 MB gacha</span>
      </button>
      <input ref={input} type="file" accept=".docx,.pdf" className="hidden" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      <Field label="Versiya uchun izoh"><Textarea rows={2} maxLength={400} disabled={busy} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: rahbar izohlari asosida 2-bo‘lim qayta yozildi." /></Field>
      {busy && <ProgressBar value={percent} label="Yuklanish jarayoni" />}
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" size="sm" icon={FlaskConical} disabled={busy} onClick={() => setFile({ name: `${student.name.split(' ')[0]}_${stage.key}.docx`, size: 1258291 })}>Namunaviy fayl tanlash</Button>
        <Button icon={Upload} disabled={!file || busy} onClick={send}>{busy ? `Yuklanmoqda… ${percent}%` : 'Tekshiruvga yuborish'}</Button>
      </div>
      <p className="text-xs text-slate-500">Demo simulyatsiya: fayl serverga yuborilmaydi, faqat nomi, hajmi va izohi saqlanadi.</p>
    </div>
  );
}

export default function Documents({ student }) {
  const { role, student: me } = useApp();
  const own = role === 'student' && me.id === student.id;
  return (
    <div className="space-y-4">
      {own && student.topicId && !isCompleted(student) && <Uploader key={student.id} student={student} />}
      <h3 className="font-bold">Versiyalar tarixi</h3>
      {!student.documents.length && <EmptyState icon={FileText} title="Hujjat yuklanmagan" text={own && !student.topicId ? 'Mavzu tasdiqlangach hujjat yuklashingiz mumkin.' : 'Yuklangan versiyalar shu yerda ko‘rinadi.'} />}
      <ul className="space-y-2">
        {student.documents.map((d) => (
          <li key={d.id} className="flex gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <FileText size={20} className="mt-0.5 shrink-0 text-indigo-500" />
            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-bold">{d.fileName}</p>
              <p className="text-xs text-slate-500">{STAGES.find((s) => s.key === d.stageKey).title} · {formatSize(d.size)} · {formatDateTime(d.uploadedAt)}</p>
              {d.note && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{d.note}</p>}
            </div>
            <span><Badge tone="indigo">{d.version}-versiya</Badge></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
