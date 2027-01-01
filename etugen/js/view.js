// Дэлгэцийн чиглэл: утсыг босоо барьсан ч тоглоомыг хэвтээ болгож эргүүлнэ. Хуруу, хэмжээсийн координатыг хөрвүүлнэ
const VIEW = { W: innerWidth, H: innerHeight, R: 0, L: 0, P: 0, get phone() { return this.L || this.P; } };
{
  const root = document.documentElement, bb = Element.prototype.getBoundingClientRect; let pref = 'land'; try { pref = localStorage.etugenView || 'land'; } catch { }
  VIEW.pref = () => pref;
  VIEW.fit = () => {
    const a = document.activeElement; if (VIEW.set && a && /INPUT|TEXTAREA/.test(a.tagName) && a.type !== 'range') return; const w = innerWidth, h = innerHeight, k = [VIEW.R, VIEW.L, VIEW.P, VIEW.W, VIEW.H].join();
    VIEW.R = +(Math.min(w, h) <= 520 && h > w && pref === 'land'); VIEW.W = VIEW.R ? h : w; VIEW.H = VIEW.R ? w : h; VIEW.P = +(VIEW.W <= 760 && VIEW.H >= VIEW.W); VIEW.L = +(!VIEW.P && VIEW.H <= 520);
    root.classList.toggle('R', !!VIEW.R); document.body?.classList.toggle('L', !!VIEW.L); document.body?.classList.toggle('P', !!VIEW.P); VIEW.set = 1; if (k !== [VIEW.R, VIEW.L, VIEW.P, VIEW.W, VIEW.H].join()) dispatchEvent(new Event('viewfit'));
  };
  VIEW.turn = v => { pref = v || (pref === 'land' ? 'port' : 'land'); try { localStorage.etugenView = pref; } catch { } VIEW.fit(); };
  // биет дэлгэцийн (x, y) → эргүүлсэн тоглоомын (y, өргөн − x)
  Element.prototype.getBoundingClientRect = function () { const r = bb.call(this); return VIEW.R ? new DOMRect(r.top, innerWidth - r.right, r.height, r.width) : r; };
  const turn = e => { const x = e.clientX, y = e.clientY; if (x === undefined) return; Object.defineProperty(e, 'clientX', { value: y, configurable: true }); Object.defineProperty(e, 'clientY', { value: innerWidth - x, configurable: true }); }, seen = new WeakSet();
  const fix = e => { if (!VIEW.R || seen.has(e)) return; seen.add(e); if (e.touches) { const q = new Set([...e.touches, ...e.changedTouches]); for (const t of q) if (!seen.has(t)) { seen.add(t); turn(t); } } else turn(e); };
  for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mousemove', 'mouseup', 'click', 'contextmenu', 'wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(k, fix, { capture: true, passive: true });
  // Гулсуур: эргүүлсэн үед хөтчийн өөрийнх нь чирэлт буруу тэнхлэгээр ажилладаг тул өөрсдөө тооцно
  let sl = null; const slide = e => { const r = sl.getBoundingClientRect(), a = +sl.min || 0, b = sl.max === '' ? 100 : +sl.max, st = +sl.step || 1, k = Math.max(0, Math.min(1, (e.clientX - r.left - 9) / Math.max(1, r.width - 18))), v = String(+(a + Math.round(k * (b - a) / st) * st).toFixed(4)); if (v !== sl.value) { sl.value = v; sl.dispatchEvent(new Event('input', { bubbles: true })); } };
  addEventListener('pointerdown', e => { if (VIEW.R && e.target.matches?.('input[type=range]')) { sl = e.target; sl.setPointerCapture?.(e.pointerId); slide(e); } }); addEventListener('pointermove', e => { if (sl) slide(e); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (sl) sl.dispatchEvent(new Event('change', { bubbles: true })); sl = null; });
  addEventListener('resize', VIEW.fit); addEventListener('orientationchange', () => setTimeout(VIEW.fit, 250)); VIEW.fit();
}
