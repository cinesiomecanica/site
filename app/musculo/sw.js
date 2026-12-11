/* Músculo do dia: recebe o lembrete e mostra o aviso; ao tocar, abre (ou traz para a frente) a página. Não guarda páginas em cache. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Músculo do dia', { body: d.corpo || 'Sua tarefa de hoje está pronta.', icon: 'icone-192.png', badge: 'icone-192.png', tag: 'musculo-do-dia', renotify: true, data: { url: d.url || self.registration.scope } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const j = l.find(c => c.url.startsWith(self.registration.scope)); return j ? j.focus() : self.clients.openWindow(url); }));
});
