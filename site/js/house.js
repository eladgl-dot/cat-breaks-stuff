// The house: which wall of which room has a door, and where it leads. Every door works from both sides.
export const ROOMS = ['bath', 'living', 'kitchen', 'garage', 'park'];
/** [room, wall, other room, wall there] */
export const DOORS = [['living', 3, 'kitchen', 4], ['living', 2, 'bath', 4], ['kitchen', 3, 'garage', 3], ['garage', 4, 'park', 6]];
/** where the door on this wall leads, or undefined */
export function beyond(room, wall) { for (const [a, i, b, k] of DOORS) { if (a === room && i === wall) return { to: b, wall: k }; if (b === room && k === wall) return { to: a, wall: i }; } }
/** the wall you look at after walking in: the door is behind you */
export const arrival = d => (d.wall + 4) % 8;
/** the picture of the next room that is seen through the open door */
export const doorPicture = (room, wall) => { const d = beyond(room, wall); return d && `img/door-${d.to}-${arrival(d)}.jpg`; };
