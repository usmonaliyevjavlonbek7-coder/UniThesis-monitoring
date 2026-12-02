import { STAGES, DEGREE_TYPES } from '../data/mockData.js';

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

export const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
};
export const formatDateTime = (iso) => {
  const d = new Date(iso);
  return `${formatDate(iso)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
export const formatSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export const daysUntil = (iso, now = new Date()) => {
  const a = new Date(iso); a.setHours(0, 0, 0, 0);
  const b = new Date(now); b.setHours(0, 0, 0, 0);
  return Math.round((a - b) / 86400000);
};

export const currentStageIndex = (student) => {
  const i = student.stages.findIndex((s) => s.status !== 'approved');
  return i === -1 ? STAGES.length - 1 : i;
};
export const isCompleted = (student) => student.stages.every((s) => s.status === 'approved');
export const isOverdue = (student) =>
  !isCompleted(student) && daysUntil(student.stages[currentStageIndex(student)].deadline) < 0;

export const STUDENT_STATUS = {
  noTopic: { label: 'Mavzu tanlanmagan', tone: 'slate' },
  active: { label: 'Jarayonda', tone: 'indigo' },
  review: { label: 'Tekshiruvda', tone: 'amber' },
  revision: { label: 'Qayta ishlashda', tone: 'orange' },
  overdue: { label: 'Muddati o‘tgan', tone: 'red' },
  done: { label: 'Himoyaga tayyor', tone: 'emerald' },
};
export const studentStatus = (student) => {
  if (isCompleted(student)) return 'done';
  if (isOverdue(student)) return 'overdue';
  if (!student.topicId) return 'noTopic';
  const s = student.stages[currentStageIndex(student)].status;
  return s === 'review' || s === 'revision' ? s : 'active';
};

export const STAGE_STATUS = {
  approved: { label: 'Tasdiqlangan', tone: 'emerald' },
  active: { label: 'Jarayonda', tone: 'indigo' },
  review: { label: 'Tekshiruvda', tone: 'amber' },
  revision: { label: 'Qayta ishlashda', tone: 'orange' },
  pending: { label: 'Kutilmoqda', tone: 'slate' },
};

export const TOPIC_STATUS = {
  free: { label: 'Bo‘sh', tone: 'emerald' },
  reserved: { label: 'Band qilingan', tone: 'amber' },
  approved: { label: 'Tasdiqlangan', tone: 'indigo' },
};

export const supervisorLoad = (data, supervisorId) => data.students.filter((s) => s.supervisorId === supervisorId).length;

export const average = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0);

export const shortName = (full = '') => {
  const [last, first] = full.split(' ');
  return first ? `${last} ${first}` : last;
};
export const initials = (full = '') => full.split(' ').slice(0, 2).map((p) => p[0]).join('');

export const normalize = (text = '') => text.toLowerCase().replace(/[‘’ʻʼ'`]/g, '');
export const matches = (query, ...fields) => !query.trim() || normalize(fields.join(' ')).includes(normalize(query.trim()));

export const reportRows = (data, students) =>
  students.map((st, i) => {
    const topic = data.topics.find((t) => t.id === st.topicId);
    const sv = data.supervisors.find((s) => s.id === st.supervisorId);
    return {
      '№': i + 1,
      'Talaba F.I.Sh.': st.name,
      'OTM': st.university,
      'Guruh': st.group,
      'Daraja': DEGREE_TYPES[st.type],
      'Mavzu': topic?.title ?? '—',
      'Ilmiy rahbar': sv?.name ?? '—',
      'Joriy bosqich': isCompleted(st) ? 'Yakunlangan' : STAGES[currentStageIndex(st)].title,
      'Bajarilish (%)': st.progress,
      'Originallik (%)': st.originality ?? '—',
      'Holat': STUDENT_STATUS[studentStatus(st)].label,
      'Joriy muddat': isCompleted(st) ? '—' : formatDate(st.stages[currentStageIndex(st)].deadline),
    };
  });

export const toCsv = (rows) => {
  if (!rows.length) return '';
  const cell = (value) => {
    let text = String(value);
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // Excel formulasi sifatida bajarilishining oldini oladi
    return `"${text.replace(/"/g, '""')}"`;
  };
  const headers = Object.keys(rows[0]);
  return [headers, ...rows.map((r) => headers.map((h) => r[h]))].map((line) => line.map(cell).join(';')).join('\r\n');
};

export const downloadCsv = (rows, fileName) => {
  const blob = new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
