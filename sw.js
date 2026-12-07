/* Pedidos de Terceirizado: deixa o app abrir mesmo sem internet (mostra a tela e o aviso de conexão).
   Sempre busca a versão nova na rede; a cópia guardada só entra quando a rede falha.
   Só mexe nos arquivos do próprio site: o banco e as bibliotecas de fora passam direto. */
const CAIXA = 'pedidos-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (r.mode !== 'navigate' && !/\.(html|json|png|js)$/.test(u.pathname)) return;   // só a página e as peças do app
  e.respondWith(
    fetch(r).then(resp => {
      if (resp && resp.ok && resp.type === 'basic') { const copia = resp.clone(); caches.open(CAIXA).then(c => c.put(r, copia)).catch(() => {}); }
      return resp;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./')).then(m => m || Response.error()))
  );
});
