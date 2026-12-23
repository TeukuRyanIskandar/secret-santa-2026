/**
 * A countdown the MC starts by hand, on the paint and hunt screens. The end time is kept in this
 * browser, so a refresh or a trip to another screen carries on. `root` holds .cd-time, .cd-start
 * and .cd-reset; `onTick` gets the seconds left, or null before the start.
 */
function tvCountdown(root, key, minutes, onTick) {
  const time = root.querySelector(".cd-time"), start = root.querySelector(".cd-start"), reset = root.querySelector(".cd-reset");
  let end = 0;
  try { end = Number(localStorage.getItem(key)) || 0; } catch { /* storage is off: a refresh starts over */ }
  if (Date.now() - end > 2 * 3600e3) end = 0; // left over from a rehearsal
  function tick() {
    const left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : null;
    const s = left ?? minutes * 60;
    const text = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    if (time.textContent !== text) time.textContent = text;
    start.hidden = !!end;
    reset.hidden = !end;
    onTick(left);
  }
  function set(value) {
    end = value;
    try { value ? localStorage.setItem(key, value) : localStorage.removeItem(key); } catch { /* as above */ }
    tick();
  }
  start.onclick = () => set(Date.now() + minutes * 60e3);
  reset.onclick = () => set(0);
  setInterval(tick, 250);
  tick();
}
