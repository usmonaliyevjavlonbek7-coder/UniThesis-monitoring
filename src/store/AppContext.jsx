import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialData } from '../data/mockData.js';

const DATA_KEY = 'unithesis:data:v1';
const PREF_KEY = 'unithesis:prefs:v1';
const DEFAULT_PREFS = { role: 'admin', supervisorId: 'sv1', studentId: 'st1', dark: false };

const read = (key) => {
  try {
    return JSON.parse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const isValid = (d) => d?.version === 1 && ['supervisors', 'students', 'topics', 'applications', 'activities', 'notifications'].every((k) => Array.isArray(d[k]));

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [data, setData] = useState(() => {
    const saved = read(DATA_KEY);
    return isValid(saved) ? saved : createInitialData();
  });
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULT_PREFS, ...(read(PREF_KEY) || {}) }));
  const [toasts, setToasts] = useState([]);
  const dataRef = useRef(data);
  const toastId = useRef(0);
  const storageWarned = useRef(false);

  const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const toast = useCallback((message, tone = 'success') => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((list) => [...list.slice(-3), { id, message, tone }]);
    setTimeout(() => dismissToast(id), 4200);
  }, [dismissToast]);

  useEffect(() => {
    if (!write(DATA_KEY, data) && !storageWarned.current) {
      storageWarned.current = true;
      toast('Brauzer xotirasiga yozib bo‘lmadi. O‘zgarishlar sahifa yopilgach saqlanmaydi.', 'error');
    }
  }, [data, toast]);

  useEffect(() => {
    write(PREF_KEY, prefs);
    document.documentElement.classList.toggle('dark', prefs.dark);
  }, [prefs]);

  // Amalni bajaradi, natija bo‘yicha bildirishnoma ko‘rsatadi va muvaffaqiyatni qaytaradi.
  const run = useCallback((action, payload) => {
    const result = action(dataRef.current, payload);
    if (result.error) {
      toast(result.error, 'error');
      return false;
    }
    dataRef.current = result.data;
    setData(result.data);
    if (result.message) toast(result.message);
    return true;
  }, [toast]);

  const updatePrefs = useCallback((patch) => setPrefs((p) => ({ ...p, ...patch })), []);

  const resetData = useCallback(() => {
    const fresh = createInitialData();
    dataRef.current = fresh;
    setData(fresh);
    setPrefs((p) => ({ ...DEFAULT_PREFS, dark: p.dark }));
    toast('Ma’lumotlar asl holiga qaytarildi.', 'info');
  }, [toast]);

  const value = useMemo(() => {
    const student = data.students.find((s) => s.id === prefs.studentId) || data.students[0];
    const supervisor = data.supervisors.find((s) => s.id === prefs.supervisorId) || data.supervisors[0];
    const me = prefs.role === 'admin'
      ? { key: 'admin', name: 'Sultonov Rustam Akbarovich', subtitle: 'Kafedra mudiri' }
      : prefs.role === 'supervisor'
        ? { key: supervisor.id, name: supervisor.name, subtitle: `${supervisor.title}, ${supervisor.university}` }
        : { key: student.id, name: student.name, subtitle: `${student.type === 'master' ? 'Magistrant' : 'Talaba'}, ${student.group}` };
    const visibleStudents = prefs.role === 'admin' ? data.students
      : prefs.role === 'supervisor' ? data.students.filter((s) => s.supervisorId === supervisor.id)
        : [student];
    return { data, prefs, role: prefs.role, me, student, supervisor, visibleStudents, run, toast, toasts, dismissToast, updatePrefs, resetData };
  }, [data, prefs, run, toast, toasts, dismissToast, updatePrefs, resetData]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
