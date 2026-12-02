import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const GUEST_STORAGE_KEY = 'meolingo_guest_progress_v1';
const VALID_CEFR_LEVELS = new Set(['A1', 'A2', 'B1', 'B2']);

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayDateString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

function computeNextStreak(currentStreak, lastPracticedDate) {
  const today = getLocalDateString();
  if (lastPracticedDate === today) {
    return { streak: Math.max(1, currentStreak), lastPracticedDate: today };
  }
  if (lastPracticedDate === getYesterdayDateString()) {
    return { streak: currentStreak + 1, lastPracticedDate: today };
  }
  return { streak: 1, lastPracticedDate: today };
}

function readGuestProgress(defaultGlossary) {
  let savedCefr = 'A2';
  try {
    const legacy = window.localStorage.getItem('meolingo_cefr_level');
    if (legacy && VALID_CEFR_LEVELS.has(legacy)) savedCefr = legacy;
  } catch {}

  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
        streak:
          typeof parsed.streak === 'number' && parsed.streak >= 0
            ? parsed.streak
            : 0,
        lastPracticedDate: parsed.lastPracticedDate || null,
        hearts:
          typeof parsed.hearts === 'number'
            ? Math.max(0, Math.min(5, parsed.hearts))
            : 5,
        chillMode: Boolean(parsed.chillMode),
        norwegianLevel: VALID_CEFR_LEVELS.has(parsed.norwegianLevel)
          ? parsed.norwegianLevel
          : savedCefr,
        glossary:
          Array.isArray(parsed.glossary) && parsed.glossary.length > 0
            ? parsed.glossary
            : [...defaultGlossary]
      };
    }
  } catch {}

  return {
    xp: 0,
    streak: 0,
    lastPracticedDate: null,
    hearts: 5,
    chillMode: false,
    norwegianLevel: savedCefr,
    glossary: [...defaultGlossary]
  };
}

export function useUserProgress(defaultGlossary = []) {
  const defaultGlossaryRef = useRef(defaultGlossary);
  const [initialGuest] = useState(() => readGuestProgress(defaultGlossary));

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'loading' | 'saving' | 'saved' | 'error'

  const [xp, setXp] = useState(initialGuest.xp);
  const [streak, setStreak] = useState(initialGuest.streak);
  const [lastPracticedDate, setLastPracticedDate] = useState(
    initialGuest.lastPracticedDate
  );
  const [hearts, setHearts] = useState(initialGuest.hearts);
  const [chillMode, setChillMode] = useState(initialGuest.chillMode);
  const [norwegianLevel, setNorwegianLevel] = useState(
    initialGuest.norwegianLevel
  );
  const [glossary, setGlossary] = useState(initialGuest.glossary);

  // Prevents overwriting cloud rows before initial fetch finishes
  const cloudHydratedForUserRef = useRef(null);
  const saveTimerRef = useRef(null);
  const lastPracticedDateRef = useRef(lastPracticedDate);
  const glossaryRef = useRef(glossary);

  useEffect(() => {
    lastPracticedDateRef.current = lastPracticedDate;
  }, [lastPracticedDate]);

  useEffect(() => {
    glossaryRef.current = glossary;
  }, [glossary]);

  const loadCloudProgress = useCallback(async (authUser) => {
    if (!supabase || !authUser) return;
    setSyncStatus('loading');
    cloudHydratedForUserRef.current = null;

    try {
      const [progressRes, glossaryRes] = await Promise.all([
        supabase
          .from('user_progress')
          .select(
            'xp, streak, last_practiced_date, hearts, cefr_level, chill_mode'
          )
          .eq('user_id', authUser.id)
          .maybeSingle(),
        supabase
          .from('user_glossary')
          .select('word, dialect, bokmal, english, example')
          .eq('user_id', authUser.id)
          .order('created_at', { ascending: false })
      ]);

      if (progressRes.error) throw progressRes.error;
      if (glossaryRes.error) throw glossaryRes.error;

      if (progressRes.data) {
        const row = progressRes.data;
        setXp(row.xp ?? 0);
        setStreak(row.streak ?? 0);
        setLastPracticedDate(row.last_practiced_date || null);
        setHearts(row.hearts ?? 5);
        setChillMode(Boolean(row.chill_mode));
        setNorwegianLevel(
          VALID_CEFR_LEVELS.has(row.cefr_level) ? row.cefr_level : 'A2'
        );
      } else {
        // Brand new account: starts with 0 XP and 0-day streak
        const displayName =
          authUser.user_metadata?.display_name ||
          authUser.user_metadata?.full_name ||
          authUser.email?.split('@')[0] ||
          'Learner';

        const freshRow = {
          user_id: authUser.id,
          display_name: displayName,
          xp: 0,
          streak: 0,
          last_practiced_date: null,
          hearts: 5,
          cefr_level: 'A2',
          chill_mode: false
        };

        const { error: insertErr } = await supabase
          .from('user_progress')
          .insert(freshRow);
        if (insertErr) throw insertErr;

        setXp(0);
        setStreak(0);
        setLastPracticedDate(null);
        setHearts(5);
        setChillMode(false);
        setNorwegianLevel('A2');
      }

      if (glossaryRes.data && glossaryRes.data.length > 0) {
        setGlossary(glossaryRes.data);
      } else {
        setGlossary([...defaultGlossaryRef.current]);
      }

      cloudHydratedForUserRef.current = authUser.id;
      setSyncStatus('saved');
    } catch (err) {
      console.error('Failed to load cloud progress:', err);
      setSyncStatus('error');
    }
  }, []);

  // Subscribe to Supabase Auth state
  useEffect(() => {
    if (!supabase) return;

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data?.session?.user || null;
      setUser(sessionUser);
      setAuthLoading(false);
      if (sessionUser) {
        loadCloudProgress(sessionUser);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user || null;
      setUser(sessionUser);
      setAuthLoading(false);

      if (sessionUser) {
        if (cloudHydratedForUserRef.current !== sessionUser.id) {
          loadCloudProgress(sessionUser);
        }
      } else {
        cloudHydratedForUserRef.current = null;
        const guest = readGuestProgress(defaultGlossaryRef.current);
        setXp(guest.xp);
        setStreak(guest.streak);
        setLastPracticedDate(guest.lastPracticedDate);
        setHearts(guest.hearts);
        setChillMode(guest.chillMode);
        setNorwegianLevel(guest.norwegianLevel);
        setGlossary(guest.glossary);
        setSyncStatus('idle');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadCloudProgress]);

  // Persist guest progress locally when signed out
  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({
          xp,
          streak,
          lastPracticedDate,
          hearts,
          chillMode,
          norwegianLevel,
          glossary
        })
      );
    } catch {}
  }, [user, xp, streak, lastPracticedDate, hearts, chillMode, norwegianLevel, glossary]);

  // Debounced cloud sync for signed-in users
  useEffect(() => {
    if (!supabase || !user || cloudHydratedForUserRef.current !== user.id) {
      return;
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSyncStatus('saving');

    saveTimerRef.current = setTimeout(async () => {
      try {
        const displayName =
          user.user_metadata?.display_name ||
          user.user_metadata?.full_name ||
          user.email?.split('@')[0] ||
          'Learner';

        const { error } = await supabase.from('user_progress').upsert(
          {
            user_id: user.id,
            display_name: displayName,
            xp,
            streak,
            last_practiced_date: lastPracticedDate,
            hearts,
            cefr_level: norwegianLevel,
            chill_mode: chillMode
          },
          { onConflict: 'user_id' }
        );

        if (error) throw error;
        setSyncStatus('saved');
      } catch (err) {
        console.error('Failed to sync progress to Supabase:', err);
        setSyncStatus('error');
      }
    }, 350);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [user, xp, streak, lastPracticedDate, hearts, chillMode, norwegianLevel]);

  // Helper to earn XP and update daily streak together
  const awardPracticeXp = useCallback((amount) => {
    const gained = Math.max(0, Number(amount) || 0);
    if (gained <= 0) return;

    const currentLastDate = lastPracticedDateRef.current;
    const today = getLocalDateString();

    setXp((prev) => prev + gained);
    setStreak((prevStreak) => {
      const next = computeNextStreak(prevStreak, currentLastDate);
      return next.streak;
    });

    if (currentLastDate !== today) {
      lastPracticedDateRef.current = today;
      setLastPracticedDate(today);
    }
  }, []);

  // Helper to unlock/merge glossary words and sync new ones to Supabase
  const unlockGlossaryWords = useCallback(
    (items, { prepend = false, onNewCount } = {}) => {
      const list = Array.isArray(items) ? items : [items];
      const valid = list.filter((item) => item && item.word);
      if (valid.length === 0) return;

      const existingWords = new Set(
        glossaryRef.current.map((g) => g.word.toLowerCase())
      );
      const seenIncoming = new Set();
      const newlyAdded = valid.filter((item) => {
        const key = item.word.toLowerCase();
        if (existingWords.has(key) || seenIncoming.has(key)) return false;
        seenIncoming.add(key);
        return true;
      });

      if (newlyAdded.length === 0) return;

      const nextGlossary = prepend
        ? [...newlyAdded, ...glossaryRef.current]
        : [...glossaryRef.current, ...newlyAdded];
      glossaryRef.current = nextGlossary;
      setGlossary(nextGlossary);

      if (typeof onNewCount === 'function') {
        onNewCount(newlyAdded.length);
      }

      if (
        supabase &&
        user &&
        cloudHydratedForUserRef.current === user.id
      ) {
        const rows = newlyAdded.map((item) => ({
          user_id: user.id,
          word: item.word,
          dialect: item.dialect || '',
          bokmal: item.bokmal || '',
          english: item.english || '',
          example: item.example || ''
        }));

        supabase
          .from('user_glossary')
          .upsert(rows, {
            onConflict: 'user_id,word,dialect',
            ignoreDuplicates: true
          })
          .then(({ error }) => {
            if (error) {
              console.error('Failed to sync glossary words:', error);
            }
          });
      }
    },
    [user]
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  return {
    user,
    authLoading,
    syncStatus,
    signOut,
    xp,
    setXp,
    streak,
    setStreak,
    hearts,
    setHearts,
    chillMode,
    setChillMode,
    norwegianLevel,
    setNorwegianLevel,
    glossary,
    setGlossary,
    awardPracticeXp,
    unlockGlossaryWords
  };
}
