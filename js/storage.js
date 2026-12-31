/* =====================================================================
   e-BimBa — Local Persistence, Multi-Child Profiles & Learning Analytics
   Tracks sessions, stars, mastery per module/level, streaks & 7-day chart
   ===================================================================== */

window.BimbaStorage = (function () {
  const KEY = 'ebimba_state_v1';

  const DEFAULT_SETTINGS = {
    voiceEnabled: true,
    musicEnabled: true,
    sfxEnabled: true,
    autoRead: true,
    preferOnlineVoice: false,
    musicVolume: 0.18
  };

  function todayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {});
        parsed.profiles = Array.isArray(parsed.profiles) ? parsed.profiles : [];
        return parsed;
      }
    } catch (e) {
      console.warn('Storage read error:', e);
    }
    return {
      activeProfileId: null,
      profiles: [],
      settings: Object.assign({}, DEFAULT_SETTINGS)
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Storage save error:', e);
    }
  }

  function getSettings() {
    return state.settings;
  }

  function updateSettings(patch) {
    state.settings = Object.assign({}, state.settings, patch);
    saveState();
    return state.settings;
  }

  function getProfiles() {
    return state.profiles;
  }

  function getActiveProfile() {
    if (!state.profiles.length) return null;
    return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
  }

  function createProfile({ name, age, avatar }) {
    const id = 'child_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const profile = {
      id,
      name: String(name || 'Adik').trim().slice(0, 24) || 'Adik',
      age: Math.max(2, Math.min(8, Number(age) || 4)),
      avatar: avatar || '🐣',
      createdAt: todayKey(),
      totalStars: 0,
      levelBest: {}, // e.g. "membaca_1": { stars: 3, bestAccuracy: 100, plays: 2 }
      sessions: []   // { moduleId, level, date, ts, durationSec, correct, total, accuracy, stars }
    };
    state.profiles.push(profile);
    state.activeProfileId = id;
    saveState();
    return profile;
  }

  function updateProfile(id, patch) {
    const p = state.profiles.find((x) => x.id === id);
    if (!p) return null;
    if (patch.name !== undefined) p.name = String(patch.name).trim().slice(0, 24) || p.name;
    if (patch.age !== undefined) p.age = Math.max(2, Math.min(8, Number(patch.age) || p.age));
    if (patch.avatar !== undefined) p.avatar = patch.avatar;
    saveState();
    return p;
  }

  function switchProfile(id) {
    if (state.profiles.some((p) => p.id === id)) {
      state.activeProfileId = id;
      saveState();
    }
    return getActiveProfile();
  }

  function deleteProfile(id) {
    state.profiles = state.profiles.filter((p) => p.id !== id);
    if (state.activeProfileId === id) {
      state.activeProfileId = state.profiles.length ? state.profiles[0].id : null;
    }
    saveState();
  }

  function recordSession({ moduleId, level, durationSec, correct, total }) {
    const p = getActiveProfile();
    if (!p) return null;
    const safeTotal = Math.max(1, Number(total) || 1);
    const safeCorrect = Math.max(0, Math.min(safeTotal, Number(correct) || 0));
    const accuracy = Math.round((safeCorrect / safeTotal) * 100);
    const stars = accuracy >= 85 ? 3 : accuracy >= 55 ? 2 : 1;
    const dur = Math.max(10, Math.round(Number(durationSec) || 20));

    const entry = {
      moduleId,
      level: Number(level) || 1,
      date: todayKey(),
      ts: Date.now(),
      durationSec: dur,
      correct: safeCorrect,
      total: safeTotal,
      accuracy,
      stars
    };
    p.sessions.push(entry);

    const key = `${moduleId}_${entry.level}`;
    const prev = p.levelBest[key];
    if (!prev) {
      p.levelBest[key] = { stars, bestAccuracy: accuracy, plays: 1 };
      p.totalStars += stars;
    } else {
      prev.plays += 1;
      if (stars > prev.stars) {
        p.totalStars += (stars - prev.stars);
        prev.stars = stars;
      } else {
        // Reward +1 bonus star for practicing again!
        p.totalStars += 1;
      }
      if (accuracy > prev.bestAccuracy) prev.bestAccuracy = accuracy;
    }

    saveState();
    return entry;
  }

  function getLevelBest(moduleId, level) {
    const p = getActiveProfile();
    if (!p) return null;
    return p.levelBest[`${moduleId}_${level}`] || null;
  }

  function getModuleTotalStars(moduleId) {
    const p = getActiveProfile();
    if (!p) return 0;
    const mod = window.BIMBA_DATA.MODULES.find((m) => m.id === moduleId);
    const maxLv = mod ? mod.levels.length : 4;
    let sum = 0;
    for (let lv = 1; lv <= maxLv; lv++) {
      const b = p.levelBest[`${moduleId}_${lv}`];
      if (b) sum += b.stars;
    }
    return sum;
  }

  function computeStreak(sessions) {
    const dates = new Set(sessions.map((s) => s.date));
    let streak = 0;
    const today = todayKey(0);
    const yesterday = todayKey(-1);
    let cursor = dates.has(today) ? 0 : dates.has(yesterday) ? -1 : null;
    if (cursor === null) return 0;
    while (dates.has(todayKey(cursor))) {
      streak++;
      cursor--;
    }
    return streak;
  }

  function predikatFromScore(accuracy, sessionsCount) {
    if (!sessionsCount) return { code: 'BB', label: 'Belum Dicoba' };
    if (accuracy >= 85) return { code: 'BSB', label: 'Berkembang Sangat Baik' };
    if (accuracy >= 70) return { code: 'BSH', label: 'Berkembang Sesuai Harapan' };
    if (accuracy >= 45) return { code: 'MB', label: 'Mulai Berkembang' };
    return { code: 'BB', label: 'Perlu Pendampingan' };
  }

  function getAnalytics(profileId) {
    const p = profileId ? state.profiles.find((x) => x.id === profileId) : getActiveProfile();
    if (!p) return null;
    const sessions = p.sessions || [];
    const totalSessions = sessions.length;
    const totalSec = sessions.reduce((a, s) => a + (s.durationSec || 0), 0);
    const totalMinutes = Math.round(totalSec / 60);
    const avgAccuracy = totalSessions
      ? Math.round(sessions.reduce((a, s) => a + s.accuracy, 0) / totalSessions)
      : 0;

    const today = todayKey(0);
    const todaySec = sessions.filter((s) => s.date === today).reduce((a, s) => a + s.durationSec, 0);
    const todayMinutes = Math.ceil(todaySec / 60);

    // 7-day history
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const last7 = [];
    let weekSec = 0;
    let activeDays7 = 0;
    for (let i = -6; i <= 0; i++) {
      const k = todayKey(i);
      const dObj = new Date();
      dObj.setDate(dObj.getDate() + i);
      const daySessions = sessions.filter((s) => s.date === k);
      const sec = daySessions.reduce((a, s) => a + s.durationSec, 0);
      weekSec += sec;
      if (sec > 0) activeDays7++;
      last7.push({
        date: k,
        day: dayNames[dObj.getDay()],
        minutes: sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0,
        sec,
        sessions: daySessions.length,
        isToday: i === 0
      });
    }

    const streak = computeStreak(sessions);

    const modSessions = { membaca: 0, menulis: 0, berhitung: 0, mencocokan: 0, merangkai: 0 };
    const moduleStats = window.BIMBA_DATA.MODULES.map((m) => {
      const ms = sessions.filter((s) => s.moduleId === m.id);
      modSessions[m.id] = ms.length;
      const avg = ms.length ? Math.round(ms.reduce((a, s) => a + s.accuracy, 0) / ms.length) : 0;
      const mins = ms.length ? Math.max(1, Math.round(ms.reduce((a, s) => a + s.durationSec, 0) / 60)) : 0;
      let highestLevel = 0;
      let stars = 0;
      const totalLv = m.levels.length;
      for (let lv = 1; lv <= totalLv; lv++) {
        const b = p.levelBest[`${m.id}_${lv}`];
        if (b) {
          highestLevel = lv;
          stars += b.stars;
        }
      }
      return {
        id: m.id,
        title: m.title,
        icon: m.icon,
        accent: m.accent,
        sessions: ms.length,
        avgAccuracy: avg,
        minutes: mins,
        stars,
        maxStars: totalLv * 3,
        totalLevels: totalLv,
        highestLevel,
        predikat: predikatFromScore(avg, ms.length)
      };
    });

    const levelsCompleted = Object.keys(p.levelBest).length;
    const totalLevelsAll = window.BIMBA_DATA.MODULES.reduce((acc, m) => acc + m.levels.length, 0);

    let intensityStatus = 'Baru Mulai';
    if (activeDays7 >= 5 && weekSec >= 1800) intensityStatus = 'Sangat Rajin & Konsisten';
    else if (activeDays7 >= 3) intensityStatus = 'Aktif & Hebat';
    else if (totalSessions >= 1) intensityStatus = 'Mulai Rutin';

    let overallGrade = 'Bintang Baru';
    if (totalSessions >= 8 && avgAccuracy >= 85) overallGrade = 'Bintang Cemerlang';
    else if (totalSessions >= 4 && avgAccuracy >= 75) overallGrade = 'Sangat Baik';
    else if (totalSessions >= 1 && avgAccuracy >= 60) overallGrade = 'Berkembang Pesat';
    else if (totalSessions >= 1) overallGrade = 'Anak Semangat';

    const statsSummary = {
      totalSessions,
      totalStars: p.totalStars,
      streak,
      modSessions
    };

    const earnedBadges = window.BIMBA_DATA.BADGES.map((b) => ({
      id: b.id,
      icon: b.icon,
      name: b.name,
      desc: b.desc,
      unlocked: b.check(statsSummary)
    }));

    return {
      profile: p,
      totalSessions,
      totalSec,
      totalMinutes,
      todaySec,
      todayMinutes,
      weekMinutes: Math.round(weekSec / 60),
      activeDays7,
      avgDurationMin: totalSessions ? Math.max(1, Math.round(totalSec / totalSessions / 60)) : 0,
      avgAccuracy,
      streak,
      levelsCompleted,
      totalLevels: totalLevelsAll,
      totalStars: p.totalStars,
      moduleStats,
      last7,
      intensityStatus,
      overallGrade,
      overallPredikat: predikatFromScore(avgAccuracy, totalSessions),
      earnedBadges
    };
  }

  function resetActiveProgress() {
    const p = getActiveProfile();
    if (!p) return;
    p.totalStars = 0;
    p.levelBest = {};
    p.sessions = [];
    saveState();
  }

  return {
    getSettings,
    updateSettings,
    getProfiles,
    getActiveProfile,
    createProfile,
    updateProfile,
    switchProfile,
    deleteProfile,
    recordSession,
    getLevelBest,
    getModuleTotalStars,
    getAnalytics,
    resetActiveProgress,
    todayKey
  };
})();
