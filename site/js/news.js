// What the "What's new?" window lists, newest first. Add an entry on top for every release that players will notice.
// Two releases on one day: give the newer entry part: 'b' (then 'c'), or players who saw the first one never see it.
export const NEWS = [
  { date: '2026-12-25', part: 'b', he: ['הבית גדל: אמבטיה וגראז׳ חדשים, מלאים בדברים לשבור', 'עוברים בין החדרים דרך הדלתות: פותחים, רואים מה יש בצד השני ונכנסים. כפתור הדלת מראה מפה של הבית', 'לילה! מתג על הקיר, השמש בגן או כפתור הירח, ומנורות חדשות בכל מקום', 'כפתור מצלמה: תמונה של הבלגן לשמירה או לשיתוף', 'אבני דומינו, מסלול כדורי באולינג, וכיורים ואמבטיה שעולים על גדותיהם', 'עכבר צעצוע ושואב אבק רובוטי שאוכל את השברים'], en: ['The house grew: a new bathroom and garage, full of things to break', 'Walk between the rooms through the doors: open one, see what is behind it and step in. The door button shows a map of the house', 'Night! A switch on the wall, the sun in the playground or the moon button, and new lamps everywhere', 'Camera button: a picture of your mess to save or share', 'Dominoes, a bowling ball run, and sinks and a tub that overflow', 'A wind-up mouse, and a robot vacuum that eats the broken pieces'] },
  { date: '2026-12-25', he: ['במכשירים איטיים המשחק עובר לבד לתמונה קלה יותר, גם כשהוא ממש איטי', 'חלון ״מה חדש?״'], en: ['Slow devices switch to a lighter picture by themselves, even very slow ones', 'This “What’s new?” window'] },
  { date: '2026-12-24', he: ['שני מקומות חדשים: מטבח וגן שעשועים', 'כפתור הדלת עובר בין המקומות, וכל מקום שומר על הבלגן שלו', 'החתול מיילל מדי פעם'], en: ['Two new places: a kitchen and a playground', 'The door button moves between places, and each one keeps its own mess', 'The cat meows now and then'] },
  { date: '2026-12-23', he: ['המשחק יצא לדרך: סלון שלם לשבור'], en: ['The game is out: a whole living room to break'] },
];
/** what tells releases apart, also two on one day */
export const idOf = n => n.date + (n.part ?? '');
/** What to do on opening the game. saved = { told, read } dates from last time, or null; returning = has this device played before? */
export function newsState(saved, returning, latest = idOf(NEWS[0])) {
  if (!saved && !returning) return { told: latest, read: latest, open: false }; // a new player has no old version to compare with
  const told = saved?.told ?? '', read = saved?.read ?? '';
  return { told: latest, read, open: told < latest };
}
/** the version label belongs to the newest entry only when that entry came out with this version */
export const versionOf = (entry, version) => (!NEWS.includes(entry) || !NEWS.some((n, i) => i < NEWS.indexOf(entry) && n.date === entry.date)) && version.startsWith(entry.date.replaceAll('-', '.')) ? version : '';
