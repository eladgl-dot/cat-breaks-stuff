// A picture of the mess, without buttons: the score, a paw stamp and the name of the game are drawn on it.
export function decorate(source, { mess, score, title, rtl }) {
  const w = source.width, h = source.height, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), u = Math.max(14, Math.min(w, h) / 26); g.drawImage(source, 0, 0);
  g.font = `600 ${u * 1.15}px Fredoka, sans-serif`; g.textBaseline = 'middle'; g.direction = rtl ? 'rtl' : 'ltr';
  const pill = (text, y, right, bg, fg) => { const tw = g.measureText(text).width, bw = tw + u * 1.5, x = right ? w - bw - u * .7 : u * .7; g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, u * 2.1, u * .7); else g.rect(x, y, bw, u * 2.1); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.fillText(text, x + bw / 2, y + u * 1.12); };
  pill(`${mess} ${score}`, u * .7, rtl, '#fff6e8', '#c8472c'); pill(title, h - u * 2.8, rtl, '#42281bdd', '#fff6e8');
  g.save(); g.translate(rtl ? u * 3.4 : w - u * 3.4, h - u * 3.4); g.rotate(rtl ? .3 : -.3); g.fillStyle = '#c8472ce6'; const s = u / 13; g.beginPath(); g.ellipse(0, 18 * s, 27 * s, 21 * s, 0, 0, 7); g.fill(); for (const [x, y] of [[-36, -8], [-14, -30], [14, -30], [36, -8]]) { g.beginPath(); g.arc(x * s, y * s, 12 * s, 0, 7); g.fill(); } g.restore(); return c;
}
/** phones and tablets: the share menu. Elsewhere, or when sharing is not possible: save the file. */
export async function hand(canvas, touch, title) {
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/jpeg', .92)); if (!blob) throw Error('no picture'); const file = new File([blob], `cat-breaks-${Date.now()}.jpg`, { type: 'image/jpeg' });
  if (touch && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'closed'; } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'saved';
}
