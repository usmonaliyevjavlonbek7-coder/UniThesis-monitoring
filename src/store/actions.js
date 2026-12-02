// Biznes qoidalari: har bir amal (holat, ma’lumot) qabul qiladi va
// { data, message } yoki { error } qaytaradi. Asl holat o‘zgartirilmaydi.
import { STAGES, MIN_ORIGINALITY } from '../data/mockData.js';
import { currentStageIndex, isCompleted, shortName, supervisorLoad } from '../utils/helpers.js';

let counter = 0;
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${(counter += 1)}`;
const stamp = () => new Date().toISOString();
const clone = (data) => JSON.parse(JSON.stringify(data));
const fail = (error) => ({ error });

const log = (data, type, text, studentId = null) => {
  data.activities = [{ id: uid('ac'), type, text, studentId, at: stamp() }, ...data.activities].slice(0, 60);
};
const notify = (data, to, text, studentId = null) => {
  if (to) data.notifications = [{ id: uid('nt'), to, text, studentId, at: stamp(), read: false }, ...data.notifications].slice(0, 120);
};
const find = (list, id) => list.find((item) => item.id === id);
const quotaError = (data, supervisorId) => {
  const sv = find(data.supervisors, supervisorId);
  if (!sv) return 'Ilmiy rahbar topilmadi.';
  return supervisorLoad(data, supervisorId) >= sv.quota
    ? `${shortName(sv.name)}ning kvotasi to‘lgan (${sv.quota}/${sv.quota}).`
    : null;
};
const hasPending = (data, studentId) => data.applications.some((a) => a.studentId === studentId && a.status === 'pending');

const attach = (data, student, topic) => {
  topic.status = 'approved';
  topic.studentId = student.id;
  student.topicId = topic.id;
  student.supervisorId = topic.supervisorId;
  student.university = find(data.supervisors, topic.supervisorId).university;
  student.progress = STAGES[0].weight;
  student.stages[0] = { ...student.stages[0], status: 'approved', approvedAt: stamp() };
  student.stages[1] = { ...student.stages[1], status: 'active' };
  notify(data, student.id, `Mavzu tasdiqlandi: “${topic.title}”.`, student.id);
  notify(data, topic.supervisorId, `${shortName(student.name)} sizga biriktirildi.`, student.id);
  log(data, 'approve', `${shortName(student.name)}ga mavzu biriktirildi.`, student.id);
};

const validateTopic = (data, form, ignoreId) => {
  const title = (form.title || '').trim();
  if (title.length < 15) return 'Mavzu nomi kamida 15 ta belgidan iborat bo‘lishi kerak.';
  if (data.topics.some((t) => t.id !== ignoreId && t.title.toLowerCase() === title.toLowerCase())) return 'Bunday nomli mavzu bazada mavjud.';
  if (!find(data.supervisors, form.supervisorId)) return 'Ilmiy rahbarni tanlang.';
  if ((form.description || '').trim().length < 20) return 'Mavzu tavsifi kamida 20 ta belgidan iborat bo‘lishi kerak.';
  return null;
};

export function saveTopic(state, { id, form }) {
  const error = validateTopic(state, form, id);
  if (error) return fail(error);
  const data = clone(state);
  const fields = { title: form.title.trim(), description: form.description.trim(), category: form.category, type: form.type, supervisorId: form.supervisorId };
  if (id) {
    const topic = find(data.topics, id);
    if (!topic) return fail('Mavzu topilmadi.');
    if (topic.status !== 'free' && (topic.type !== fields.type || topic.supervisorId !== fields.supervisorId)) {
      return fail('Band yoki tasdiqlangan mavzuning darajasi va rahbarini o‘zgartirib bo‘lmaydi.');
    }
    Object.assign(topic, fields);
    log(data, 'edit', `Mavzu tahrirlandi: “${topic.title}”.`);
    return { data, message: 'Mavzu muvaffaqiyatli yangilandi.' };
  }
  data.topics.unshift({ id: uid('tp'), ...fields, status: 'free', studentId: null });
  log(data, 'edit', `Yangi mavzu qo‘shildi: “${fields.title}”.`);
  return { data, message: 'Yangi mavzu bazaga qo‘shildi.' };
}

export function deleteTopic(state, { id }) {
  const topic = find(state.topics, id);
  if (!topic) return fail('Mavzu topilmadi.');
  if (topic.status === 'approved') return fail('Tasdiqlangan mavzuni o‘chirishdan oldin biriktirishni bekor qiling.');
  const data = clone(state);
  data.applications.filter((a) => a.topicId === id && a.status === 'pending').forEach((a) => {
    a.status = 'rejected';
    notify(data, a.studentId, `Siz ariza bergan mavzu o‘chirildi: “${topic.title}”.`, a.studentId);
  });
  data.topics = data.topics.filter((t) => t.id !== id);
  log(data, 'edit', `Mavzu o‘chirildi: “${topic.title}”.`);
  return { data, message: 'Mavzu o‘chirildi.' };
}

export function unassignTopic(state, { id }) {
  const data = clone(state);
  const topic = find(data.topics, id);
  if (!topic || topic.status !== 'approved') return fail('Bu mavzu hech kimga biriktirilmagan.');
  const student = find(data.students, topic.studentId);
  notify(data, student.id, 'Mavzuga biriktirilishingiz bekor qilindi. Yangi mavzu tanlang.', student.id);
  notify(data, topic.supervisorId, `${shortName(student.name)}ning biriktirilishi bekor qilindi.`, student.id);
  log(data, 'revision', `${shortName(student.name)}ning mavzuga biriktirilishi bekor qilindi.`, student.id);
  const week = new Date(Date.now() + 7 * 86400000).toISOString();
  Object.assign(student, {
    topicId: null, supervisorId: null, progress: 0, originality: null, documents: [], comments: [],
    stages: student.stages.map((s, i) => ({ ...s, status: i === 0 ? 'active' : 'pending', approvedAt: null, deadline: i === 0 ? week : s.deadline })),
  });
  topic.status = 'free';
  topic.studentId = null;
  return { data, message: 'Biriktirish bekor qilindi, mavzu yana bo‘sh.' };
}

export function assignTopic(state, { topicId, studentId }) {
  const data = clone(state);
  const topic = find(data.topics, topicId);
  const student = find(data.students, studentId);
  if (!topic || !student) return fail('Mavzu va talabani tanlang.');
  if (topic.status !== 'free') return fail('Faqat bo‘sh mavzuni to‘g‘ridan to‘g‘ri biriktirish mumkin.');
  if (student.topicId) return fail('Talabaga allaqachon mavzu biriktirilgan.');
  if (hasPending(data, studentId)) return fail('Talabaning ko‘rib chiqilmagan arizasi bor. Avval uni hal qiling.');
  if (student.type !== topic.type) return fail('Mavzu darajasi talaba darajasiga mos emas.');
  const quota = quotaError(data, topic.supervisorId);
  if (quota) return fail(quota);
  attach(data, student, topic);
  return { data, message: 'Mavzu talabaga biriktirildi.' };
}

export function applyForTopic(state, { studentId, topicId, reason }) {
  const data = clone(state);
  const topic = find(data.topics, topicId);
  const student = find(data.students, studentId);
  if (!topic || !student) return fail('Mavzu topilmadi.');
  if (student.topicId) return fail('Sizga allaqachon mavzu biriktirilgan.');
  if (hasPending(data, studentId)) return fail('Sizda ko‘rib chiqilayotgan ariza mavjud.');
  if (topic.status !== 'free') return fail('Bu mavzu hozir bo‘sh emas.');
  if (student.type !== topic.type) return fail('Bu mavzu sizning ta’lim darajangizga mos emas.');
  const quota = quotaError(data, topic.supervisorId);
  if (quota) return fail(quota);
  topic.status = 'reserved';
  data.applications.unshift({ id: uid('ap'), studentId, kind: 'catalog', topicId, status: 'pending', createdAt: stamp(), reason: (reason || '').trim(), proposal: null });
  notify(data, 'admin', `${shortName(student.name)} mavzu uchun ariza yubordi.`, studentId);
  log(data, 'application', `${shortName(student.name)} katalogdagi mavzuga ariza yubordi.`, studentId);
  return { data, message: 'Arizangiz kafedra mudiriga yuborildi.' };
}

export function proposeTopic(state, { studentId, form }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student) return fail('Talaba topilmadi.');
  if (student.topicId) return fail('Sizga allaqachon mavzu biriktirilgan.');
  if (hasPending(data, studentId)) return fail('Sizda ko‘rib chiqilayotgan ariza mavjud.');
  const title = (form.title || '').trim();
  if (title.length < 15) return fail('Mavzu nomi kamida 15 ta belgidan iborat bo‘lishi kerak.');
  if (data.topics.some((t) => t.title.toLowerCase() === title.toLowerCase())) return fail('Bunday nomli mavzu bazada mavjud.');
  if ((form.reason || '').trim().length < 30) return fail('Asoslash kamida 30 ta belgidan iborat bo‘lishi kerak.');
  const quota = quotaError(data, form.supervisorId);
  if (quota) return fail(quota);
  data.applications.unshift({ id: uid('ap'), studentId, kind: 'proposal', topicId: null, status: 'pending', createdAt: stamp(), reason: form.reason.trim(), proposal: { title, category: form.category, supervisorId: form.supervisorId } });
  notify(data, 'admin', `${shortName(student.name)} o‘z mavzusini taklif qildi.`, studentId);
  log(data, 'application', `${shortName(student.name)} o‘z mavzusini taklif qildi.`, studentId);
  return { data, message: 'Taklifingiz kafedra mudiriga yuborildi.' };
}

export function decideApplication(state, { id, approve }) {
  const data = clone(state);
  const app = find(data.applications, id);
  if (!app || app.status !== 'pending') return fail('Ariza allaqachon ko‘rib chiqilgan.');
  const student = find(data.students, app.studentId);
  let topic = app.topicId ? find(data.topics, app.topicId) : null;
  if (!approve) {
    app.status = 'rejected';
    if (topic) topic.status = 'free';
    notify(data, student.id, 'Mavzu bo‘yicha arizangiz rad etildi. Boshqa mavzu tanlashingiz mumkin.', student.id);
    log(data, 'revision', `${shortName(student.name)}ning arizasi rad etildi.`, student.id);
    return { data, message: 'Ariza rad etildi.' };
  }
  if (student.topicId) return fail('Talabaga allaqachon mavzu biriktirilgan.');
  const quota = quotaError(data, topic ? topic.supervisorId : app.proposal.supervisorId);
  if (quota) return fail(quota);
  if (app.kind === 'proposal') {
    if (data.topics.some((t) => t.title.toLowerCase() === app.proposal.title.toLowerCase())) return fail('Bunday nomli mavzu bazada mavjud.');
    topic = { id: uid('tp'), ...app.proposal, type: student.type, description: app.reason, status: 'free', studentId: null };
    data.topics.unshift(topic);
    app.topicId = topic.id;
  }
  if (!topic) return fail('Mavzu topilmadi.');
  app.status = 'approved';
  attach(data, student, topic);
  return { data, message: 'Ariza tasdiqlandi va mavzu biriktirildi.' };
}

export function withdrawApplication(state, { id }) {
  const data = clone(state);
  const app = find(data.applications, id);
  if (!app || app.status !== 'pending') return fail('Ariza allaqachon ko‘rib chiqilgan.');
  app.status = 'withdrawn';
  const topic = app.topicId && find(data.topics, app.topicId);
  if (topic) topic.status = 'free';
  log(data, 'edit', `${shortName(find(data.students, app.studentId).name)} arizasini qaytarib oldi.`, app.studentId);
  return { data, message: 'Ariza qaytarib olindi.' };
}

export function uploadDocument(state, { studentId, fileName, size, note }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student?.topicId) return fail('Hujjat yuklash uchun avval mavzu tasdiqlanishi kerak.');
  if (isCompleted(student)) return fail('Ish yakunlangan, yangi hujjat qabul qilinmaydi.');
  if (!/\.(docx|pdf)$/i.test(fileName || '')) return fail('Faqat .docx yoki .pdf formatidagi fayl qabul qilinadi.');
  if (!size) return fail('Tanlangan fayl bo‘sh.');
  if (size > 20 * 1048576) return fail('Fayl hajmi 20 MB dan oshmasligi kerak.');
  const idx = currentStageIndex(student);
  const stage = student.stages[idx];
  const version = student.documents.filter((d) => d.stageKey === stage.key).length + 1;
  student.documents.unshift({ id: uid('doc'), stageKey: stage.key, fileName, size, version, note: (note || '').trim(), uploadedAt: stamp() });
  stage.status = 'review';
  notify(data, student.supervisorId, `${shortName(student.name)} “${STAGES[idx].title}” bo‘yicha hujjat yubordi.`, studentId);
  log(data, 'upload', `${shortName(student.name)} “${STAGES[idx].title}” hujjatining ${version}-versiyasini yukladi.`, studentId);
  return { data, message: `Hujjatning ${version}-versiyasi tekshiruvga yuborildi.` };
}

const pushComment = (data, student, kind, stageKey, text) => {
  const author = find(data.supervisors, student.supervisorId).name;
  student.comments.unshift({ id: uid('cm'), author, kind, stageKey, text, at: stamp() });
};

export function approveStage(state, { studentId, comment }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student?.topicId) return fail('Talabaga mavzu biriktirilmagan.');
  if (isCompleted(student)) return fail('Barcha bosqichlar tasdiqlangan.');
  const idx = currentStageIndex(student);
  const stage = student.stages[idx];
  if (stage.status === 'revision') return fail('Talaba qayta ishlangan hujjatni yuborishini kuting.');
  if (STAGES[idx].key === 'plagiarism') {
    const min = MIN_ORIGINALITY[student.type];
    if (student.originality === null) return fail('Avval originallik ko‘rsatkichini kiriting.');
    if (student.originality < min) return fail(`Originallik kamida ${min}% bo‘lishi kerak (hozir ${student.originality}%).`);
  }
  stage.status = 'approved';
  stage.approvedAt = stamp();
  if (student.stages[idx + 1]) student.stages[idx + 1].status = 'active';
  student.progress = isCompleted(student) ? 100 : Math.max(student.progress, STAGES[idx].weight);
  if (comment?.trim()) pushComment(data, student, 'approve', stage.key, comment.trim());
  notify(data, studentId, `“${STAGES[idx].title}” bosqichi tasdiqlandi.`, studentId);
  log(data, 'approve', `${shortName(student.name)}ning “${STAGES[idx].title}” bosqichi tasdiqlandi.`, studentId);
  return { data, message: `“${STAGES[idx].title}” bosqichi tasdiqlandi.` };
}

export function requestRevision(state, { studentId, comment }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student?.topicId || isCompleted(student)) return fail('Qayta ishlashga yuboriladigan bosqich yo‘q.');
  if (!comment?.trim()) return fail('Qayta ishlash sababini izohda yozing.');
  const idx = currentStageIndex(student);
  student.stages[idx].status = 'revision';
  pushComment(data, student, 'revision', STAGES[idx].key, comment.trim());
  notify(data, studentId, `“${STAGES[idx].title}” bosqichi qayta ishlashga yuborildi.`, studentId);
  log(data, 'revision', `${shortName(student.name)}ning “${STAGES[idx].title}” bosqichi qayta ishlashga yuborildi.`, studentId);
  return { data, message: 'Ish qayta ishlashga yuborildi.' };
}

export function updateMetrics(state, { studentId, progress, originality }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student?.topicId) return fail('Talabaga mavzu biriktirilmagan.');
  const value = Number(progress);
  if (!Number.isFinite(value) || value < 0 || value > 100) return fail('Bajarilish foizi 0 dan 100 gacha bo‘lishi kerak.');
  if (isCompleted(student) && value !== 100) return fail('Yakunlangan ishning ko‘rsatkichi 100% bo‘lib qoladi.');
  if (!isCompleted(student) && value > 99) return fail('100% faqat barcha bosqichlar tasdiqlangach qo‘yiladi.');
  let score = null;
  if (originality !== '' && originality !== null && originality !== undefined) {
    score = Number(originality);
    if (!Number.isFinite(score) || score < 0 || score > 100) return fail('Originallik 0 dan 100 gacha bo‘lishi kerak.');
  }
  const antiplagiarism = student.stages.find((s) => s.key === 'plagiarism');
  if (antiplagiarism.status === 'approved' && (score === null || score < MIN_ORIGINALITY[student.type])) {
    return fail(`Antiplagiat tasdiqlangan: originallik ${MIN_ORIGINALITY[student.type]}% dan past bo‘lishi mumkin emas.`);
  }
  student.progress = Math.round(value);
  student.originality = score === null ? null : Math.round(score);
  notify(data, studentId, `Ko‘rsatkichlar yangilandi: bajarilish ${student.progress}%.`, studentId);
  log(data, 'edit', `${shortName(student.name)}ning ko‘rsatkichlari yangilandi.`, studentId);
  return { data, message: 'Ko‘rsatkichlar saqlandi.' };
}

export function addComment(state, { studentId, comment }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student?.supervisorId) return fail('Talabaga rahbar biriktirilmagan.');
  if (!comment?.trim()) return fail('Izoh matnini yozing.');
  pushComment(data, student, 'comment', student.stages[currentStageIndex(student)].key, comment.trim());
  notify(data, studentId, 'Ilmiy rahbaringiz yangi izoh qoldirdi.', studentId);
  log(data, 'comment', `${shortName(student.name)}ning ishiga izoh qo‘shildi.`, studentId);
  return { data, message: 'Izoh qo‘shildi.' };
}

export function setDeadline(state, { studentId, date }) {
  const data = clone(state);
  const student = find(data.students, studentId);
  if (!student || isCompleted(student)) return fail('Muddat belgilanadigan bosqich yo‘q.');
  const value = new Date(`${date}T18:00:00`);
  if (Number.isNaN(value.getTime())) return fail('Sanani to‘g‘ri kiriting.');
  const idx = currentStageIndex(student);
  student.stages[idx].deadline = value.toISOString();
  notify(data, studentId, `“${STAGES[idx].title}” bosqichi muddati o‘zgartirildi.`, studentId);
  log(data, 'edit', `${shortName(student.name)} uchun bosqich muddati o‘zgartirildi.`, studentId);
  return { data, message: 'Bosqich muddati yangilandi.' };
}

export function setQuota(state, { supervisorId, quota }) {
  const data = clone(state);
  const sv = find(data.supervisors, supervisorId);
  const value = Number(quota);
  if (!sv || !Number.isInteger(value) || value < 1 || value > 15) return fail('Kvota 1 dan 15 gacha butun son bo‘lishi kerak.');
  const load = supervisorLoad(data, supervisorId);
  if (value < load) return fail(`Kvota joriy yuklamadan (${load}) kam bo‘lishi mumkin emas.`);
  sv.quota = value;
  log(data, 'edit', `${shortName(sv.name)}ning kvotasi ${value} ga o‘zgartirildi.`);
  return { data, message: 'Kvota yangilandi.' };
}

export function markNotifications(state, { to, id }) {
  const data = clone(state);
  data.notifications.forEach((n) => {
    if (n.to === to && (!id || n.id === id)) n.read = true;
  });
  return { data, message: id ? null : 'Barcha bildirishnomalar o‘qilgan deb belgilandi.' };
}
