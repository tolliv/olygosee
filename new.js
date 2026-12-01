self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING_AND_RECACHE') {
    // Plus besoin de forcerRecacheAssets ici, c'est déjà fait
    self.skipWaiting();

    const replyPort = event.ports && event.ports[0];
    if (replyPort) replyPort.postMessage({ ok: true });
  }
  // ... reste du code
});