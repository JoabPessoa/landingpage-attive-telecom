/* global A */
(function () {
  'use strict';
  const $ = A.$;
  const MENU = [
    { id: 'visao-geral', desc: '', label: 'Início', icon: 'home' },
    { id: 'calendario', desc: 'Escala da equipe', label: 'Calendário de Escalas', icon: 'calendar' },
    { id: 'minhas-folgas', desc: 'Suas folgas e pedidos de troca', label: 'Minhas Folgas', icon: 'swap', when: () => A.hasSchedule(A.me) },
    { id: 'solicitacoes', desc: 'Aprovar ou recusar pedidos', label: 'Solicitações de Folgas', icon: 'inbox', when: () => A.isAdmin() },
    { id: 'horas', desc: 'Registrar e validar horas', label: 'Registro de Horas', icon: 'clock', when: () => A.isAdmin() || A.me.can_log_hours },
    { id: 'feriados', desc: 'Feriados e quem trabalha', label: 'Feriados', icon: 'flag' },
    { id: 'funcionarios', desc: 'Cadastro e acessos', label: 'Funcionários', icon: 'users', when: () => A.isAdmin() },
    { id: 'relatorios', desc: 'Exportar em PDF ou Excel', label: 'Relatórios', icon: 'chart', when: () => A.isAdmin() },
    { id: 'notificacoes', desc: 'Avisos e lembretes', label: 'Notificações', icon: 'bell' },
    { id: 'configuracoes', desc: 'Regras da empresa', label: 'Configurações', icon: 'settings', when: () => A.isAdmin() },
    { id: 'perfil', desc: 'Seus dados e senha', label: 'Meu Perfil', icon: 'user' }
  ];
  const allowed = () => MENU.filter((m) => !m.when || m.when());
  A.menuItems = allowed;

  function show(id) { $('#loginView').hidden = id !== 'login'; $('#appView').hidden = id !== 'app'; }

  A.refreshChrome = () => { $('#userChip').innerHTML = `${A.avatar(A.me, 32)}<span class="nm">${A.esc(A.first(A.me.full_name))}</span>`; };
  A.refreshBell = async () => {
    if (!A.me) return;
    const { count } = await A.sb.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', A.me.id).is('read_at', null);
    const b = $('#bellCount');
    b.textContent = count > 99 ? '99+' : String(count || 0);
    b.hidden = !count;
  };

  let seq = 0;
  async function route() {
    if (!A.me) return;
    const items = allowed();
    let id = (location.hash.replace(/^#\/?/, '') || '').split('?')[0];
    if (!items.some((m) => m.id === id)) { id = 'visao-geral'; if (location.hash !== '#/visao-geral') history.replaceState(null, '', '#/visao-geral'); }
    const page = A.pages[id];
    const mine = ++seq;
    document.title = `${page.title} | Área Administrativa`;
    $('#pageTitle').textContent = page.title;
    document.body.dataset.page = id;
    A.$$('#menu a').forEach((a) => a.classList.toggle('on', a.dataset.id === id));
    document.body.classList.remove('menu-open');
    const root = $('#content');
    try {
      await page.render(root);
      A.$$('table.tbl', root).forEach((t) => {
        const heads = A.$$('thead th', t).map((x) => x.textContent.trim());
        A.$$('tbody tr', t).forEach((tr) => A.$$('td', tr).forEach((td, i) => { if (heads[i] && !td.hasAttribute('colspan')) td.dataset.l = heads[i]; }));
      });
      const f = $('.filters', root);
      if (f) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn filters-toggle'; b.textContent = 'Filtros';
        b.onclick = () => f.classList.toggle('open');
        f.before(b);
      }
      const h = $('.page-head h2', root);
      if (h && h.firstChild && h.firstChild.nodeType === 3 && h.firstChild.textContent.trim().toLowerCase() === page.title.toLowerCase()) {
        h.firstChild.remove();
        if (!h.textContent.trim()) h.remove();
      }
    }
    catch (e) { if (mine === seq) root.innerHTML = `<div class="form-error">${A.esc(A.errMsg(e))}</div>`; }
    if (mine === seq) { window.scrollTo(0, 0); A.refreshBell(); }
  }

  async function enter() {
    await Promise.all([A.loadStaff(), A.loadSettings()]);
    $('#menu').innerHTML = allowed().map((m) => `<a href="#/${m.id}" data-id="${m.id}">${A.icon(m.icon)}<span>${A.esc(m.label)}</span></a>`).join('');
    $('#logoutBtn').innerHTML = `${A.icon('logout')}<span>Sair</span>`;
    $('#logoutBtn').onclick = A.logout;
    $('#menuBtn').innerHTML = A.icon('menu', 22);
    $('#bellIcon').innerHTML = A.icon('bell', 20);
    $('#userChip').innerHTML = `${A.avatar(A.me, 28)}<span class="nm">${A.esc(A.first(A.me.full_name))}</span>`;
    $('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
    $('#scrim').onclick = () => document.body.classList.remove('menu-open');
    show('app');
    if (A.me.must_change_password) { await A.changePasswordModal(true); }
    A.rpc('generate_my_reminders').then(() => A.refreshBell()).catch(() => {});
    clearInterval(A.poll);
    A.poll = setInterval(A.refreshBell, 60000);
    window.removeEventListener('hashchange', route);
    window.addEventListener('hashchange', route);
    await route();
  }

  async function boot() {
    const me = await A.loadMe();
    if (me && !me.active) { await A.sb.auth.signOut(); A.me = null; }
    if (A.me) return enter();
    show('login');
    $('#loginUser').focus();
  }

  $('#loginForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('#loginBtn'), err = $('#loginError');
    err.hidden = true; btn.disabled = true; btn.textContent = 'Entrando…';
    try {
      await A.login($('#loginUser').value, $('#loginPass').value);
      const me = await A.loadMe();
      if (!me) throw new Error('Usuário ou senha inválidos.');
      if (!me.active) { await A.sb.auth.signOut(); A.me = null; throw new Error('Seu acesso está desativado. Fale com a administração.'); }
      $('#loginPass').value = '';
      await enter();
    } catch (e) { err.textContent = A.errMsg(e); err.hidden = false; }
    btn.disabled = false; btn.textContent = 'Entrar';
  });

  /* olho da senha */
  const eye = $('#passEye'), pass = $('#loginPass');
  const paintEye = () => { eye.innerHTML = A.icon(pass.type === 'password' ? 'eye' : 'eyeoff', 20); eye.setAttribute('aria-label', pass.type === 'password' ? 'Mostrar senha' : 'Ocultar senha'); };
  paintEye();
  eye.addEventListener('click', () => { pass.type = pass.type === 'password' ? 'text' : 'password'; paintEye(); pass.focus(); });

  /* esqueci minha senha */
  $('#forgotBtn').addEventListener('click', () => {
    A.modal({
      title: 'Esqueci minha senha',
      html: `<p class="muted" style="margin-bottom:6px">Informe seu usuário. A administração recebe o aviso e entrega uma senha temporária; no primeiro acesso você cria a sua nova senha.</p>
        <label for="fpUser">Usuário</label><input id="fpUser" type="text" autocapitalize="none" spellcheck="false" autocomplete="username" placeholder="seu.usuario" value="${A.esc($('#loginUser').value.trim())}">`,
      actions: [
        { label: 'Cancelar' },
        { label: 'Avisar a administração', cls: 'primary', close: false, onClick: async (api) => {
          await A.requestPasswordReset(api.el.querySelector('#fpUser').value);
          api.body.innerHTML = `<div class="fp-done">${A.icon('check', 30)}<h4>Pedido enviado</h4><p class="muted">Se o usuário existir, a administração já foi avisada. Fale com ela para receber sua senha temporária.</p></div>`;
          const foot = api.el.querySelector('.modal-foot');
          foot.innerHTML = '<button class="btn primary" type="button">Entendi</button>';
          foot.firstChild.onclick = () => api.close();
        } }
      ]
    });
  });

  A.sb.auth.onAuthStateChange((evt) => { if (evt === 'SIGNED_OUT' && A.me) { A.me = null; location.reload(); } });
  boot().catch((e) => { show('login'); const er = $('#loginError'); er.textContent = A.errMsg(e); er.hidden = false; });
})();
