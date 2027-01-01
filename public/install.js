(() => {
  const button = document.querySelector('#install');
  const status = document.querySelector('#status');
  let pending = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone()) { button.hidden = true; status.textContent = 'SkillProof AI is already open as an app.'; }
  else status.textContent = 'Use Install app, or the browser instructions below.';
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); pending = event; status.textContent = 'Ready to install on this device.';
  });
  window.addEventListener('appinstalled', () => { pending = null; button.hidden = true; status.textContent = 'SkillProof AI is installed.'; });
  // Visiting this dedicated install page opts in to the public static offline shell.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', {scope:'/'}).catch(() => {});
  button.addEventListener('click', async () => {
    if (!pending) { status.textContent = 'Use your browser’s Install app / Add to Home Screen command below.'; return; }
    const prompt = pending; pending = null;
    try { await prompt.prompt(); const choice = await prompt.userChoice; status.textContent = choice.outcome === 'accepted' ? 'Installation requested.' : 'Installation cancelled.'; }
    catch { status.textContent = 'Open the browser menu to install.'; }
  });
})();
