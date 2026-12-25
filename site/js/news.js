// What the "What's new?" window lists, newest first. Add an entry on top for every release that players will notice.
export const NEWS = [
  { date: '2026-12-25', he: ['במכשירים איטיים המשחק עובר לבד לתמונה קלה יותר, גם כשהוא ממש איטי', 'חלון ״מה חדש?״'], en: ['Slow devices switch to a lighter picture by themselves, even very slow ones', 'This “What’s new?” window'] },
  { date: '2026-12-24', he: ['שני מקומות חדשים: מטבח וגן שעשועים', 'כפתור הדלת עובר בין המקומות, וכל מקום שומר על הבלגן שלו', 'החתול מיילל מדי פעם'], en: ['Two new places: a kitchen and a playground', 'The door button moves between places, and each one keeps its own mess', 'The cat meows now and then'] },
  { date: '2026-12-23', he: ['המשחק יצא לדרך: סלון שלם לשבור'], en: ['The game is out: a whole living room to break'] },
];
/** What to do on opening the game. saved = { told, read } dates from last time, or null; returning = has this device played before? */
export function newsState(saved, returning, latest = NEWS[0].date) {
  if (!saved && !returning) return { told: latest, read: latest, open: false }; // a new player has no old version to compare with
  const told = saved?.told ?? '', read = saved?.read ?? '';
  return { told: latest, read, open: told < latest };
}
/** the version label belongs to the newest entry only when that entry came out with this version */
export const versionOf = (entry, version) => version.startsWith(entry.date.replaceAll('-', '.')) ? version : '';
