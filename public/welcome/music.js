(() => {
  const song = document.getElementById('music');
  const button = document.getElementById('sound');
  let enabled = true;
  song.volume = 0.38;
  const update = () => {
    const label = enabled ? 'Mute Christmas music' : 'Play Christmas music';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.setAttribute('aria-pressed', String(enabled));
  };
  function start() {
    if (!enabled || !song.paused) return;
    song.play().catch(error => {
      // Browsers may require a real tap or keypress before allowing audio.
      if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
      button.title = 'Music unavailable';
    });
  }
  function unlock(event) {
    if (!button.contains(event.target)) start();
  }
  button.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) start();
    else song.pause();
    update();
  });
  for (const event of ['pointerdown','touchend','keydown','click']) {
    document.addEventListener(event,unlock,{capture:true,passive:true});
  }
  update();
  start();
})();
