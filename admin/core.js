/* global supabase, XLSX */
(function () {
  'use strict';
  const cfg = window.ATTIVE_ADMIN;
  const sb = supabase.createClient(cfg.url, cfg.key);
  const A = (window.A = { sb, me: null, staff: [], byId: {}, ws: {}, settings: null, pages: {}, cleanup: null });
  const DOMAIN = 'funcionarios.attivetelecom.com.br';

  /* ---------- utilidades ---------- */
  A.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.$ = (sel, root) => (root || document).querySelector(sel);
  A.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  A.DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  A.DOW_LONG = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  A.MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  A.iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  A.parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  A.today = () => A.iso(new Date());
  A.addDays = (s, n) => { const d = A.parse(s); d.setDate(d.getDate() + n); return A.iso(d); };
  A.fmt = (s) => (s ? s.split('-').reverse().join('/') : '');
  A.fmtShort = (s) => (s ? s.split('-').reverse().slice(0, 2).join('/') : '');
  A.dow = (s) => A.parse(s).getDay();
  A.isoDow = (s) => { const d = A.dow(s); return d === 0 ? 7 : d; };
  A.weekStart = (s) => A.addDays(s, -(A.isoDow(s) - 1));
  A.monthStart = (s) => s.slice(0, 8) + '01';
  A.monthEnd = (s) => { const d = A.parse(s); return A.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
  A.t5 = (t) => (t ? String(t).slice(0, 5) : '');
  A.fmtMin = (m) => { const neg = m < 0; m = Math.abs(Math.round(m || 0)); return `${neg ? '-' : ''}${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
  A.toMin = (t) => { if (!t) return null; const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  A.first = (n) => String(n || '').split(' ')[0];
  A.initial = (n) => String(n || '?').trim().charAt(0).toUpperCase();

  A.ROLES = { atendente: 'Atendente', tecnico: 'Técnico', registro_horas: 'Registro de horas', administrador: 'Administrador' };
  A.KIND = {
    trabalho: 'Trabalho', folga: 'Folga', folga_compensatoria: 'Folga compensatória', ferias: 'Férias', ausencia: 'Ausência justificada'
  };
  A.HTYPE = { nacional: 'Nacional', estadual: 'Estadual', municipal: 'Municipal', facultativo: 'Ponto facultativo', fechamento: 'Fechamento da empresa' };
  A.STATUS = { pendente: 'Pendente', aprovada: 'Aprovada', recusada: 'Recusada', cancelada: 'Cancelada', registrado: 'Registrado', validado: 'Validado', corrigido: 'Corrigido' };
  A.isAdmin = () => !!A.me && A.me.job_role === 'administrador';
  A.hasSchedule = (p) => !!p && ['tecnico', 'atendente'].includes(p.job_role);
  A.chip = (kind, label) => `<span class="chip k-${A.esc(kind)}">${A.esc(label || A.KIND[kind] || A.STATUS[kind] || kind)}</span>`;
  A.dot = (c) => `<span class="dot" style="background:${A.esc(c || '#999')}"></span>`;
  A.avatar = (p, size) => {
    const sz = size ? `width:${size}px;height:${size}px;font-size:${Math.round(size * .43)}px;` : '';
    if (p && p.avatar_url) return `<span class="avatar" style="${sz}background:#e5e9f3 url('${A.esc(p.avatar_url)}') center/cover no-repeat" role="img" aria-label="${A.esc(p.full_name)}"></span>`;
    return `<span class="avatar" style="background:${A.esc(p?.color || '#999')};${sz}">${A.esc(A.initial(p?.full_name))}</span>`;
  };

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-5M9.9 5.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M3 3l18 18"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17V9M13 17V5M18 17v-6"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'
  };
  A.icon = (n, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  A.errMsg = (e) => {
    const m = (e && (e.message || e.error_description || e.error)) || 'Erro inesperado.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Tente de novo.';
    return String(m).replace(/^.*?(Conflito)/, '$1');
  };

  /* ---------- toast / modal ---------- */
  A.toast = (msg, type) => {
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    A.$('#toasts').append(t);
    setTimeout(() => t.remove(), type === 'err' ? 6500 : 3800);
  };

  A.modal = function (o) {
    const wrap = document.createElement('div');
    wrap.className = 'modal-back';
    wrap.innerHTML = `<div class="modal ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true"><div class="modal-head"><h3>${A.esc(o.title)}</h3>${o.locked ? '' : '<button class="icon-btn" data-x aria-label="Fechar" type="button">✕</button>'}</div><div class="modal-body"></div><div class="modal-foot"></div></div>`;
    const body = A.$('.modal-body', wrap);
    if (o.node) body.append(o.node); else body.innerHTML = o.html || '';
    const foot = A.$('.modal-foot', wrap);
    const api = {
      el: wrap, body,
      close() { wrap.remove(); if (!A.$('.modal-back')) document.body.classList.remove('no-scroll'); if (o.onClose) o.onClose(); }
    };
    (o.actions || []).forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.cls || '');
      b.textContent = a.label;
      b.onclick = async () => {
        if (a.onClick) {
          b.disabled = true;
          try { const r = await a.onClick(api); if (r === false) { b.disabled = false; return; } }
          catch (e) { A.toast(A.errMsg(e), 'err'); b.disabled = false; return; }
        }
        if (a.close !== false) api.close();
      };
      foot.append(b);
    });
    const x = A.$('[data-x]', wrap);
    if (x) x.onclick = api.close;
    if (!o.locked) wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) api.close(); });
    document.body.append(wrap);
    document.body.classList.add('no-scroll');
    const f = A.$('input:not([type=hidden]),select,textarea', body);
    if (f && !o.noFocus) setTimeout(() => f.focus(), 30);
    return api;
  };

  A.confirm = (msg, label, danger) => new Promise((res) => {
    let done = false;
    A.modal({
      title: 'Confirmação', html: `<p style="margin-top:10px">${A.esc(msg)}</p>`,
      actions: [
        { label: 'Cancelar', cls: 'ghost', onClick: () => { done = true; res(false); } },
        { label: label || 'Confirmar', cls: danger ? 'danger' : 'primary', onClick: () => { done = true; res(true); } }
      ],
      onClose: () => { if (!done) res(false); }
    });
  });

  /* ---------- dados ---------- */
  A.rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw error; return data; };
  A.must = (r) => { if (r.error) throw r.error; return r.data; };

  A.loadStaff = async () => {
    const [p, w] = await Promise.all([sb.from('profiles').select('*').order('full_name'), sb.from('work_schedules').select('*')]);
    A.staff = A.must(p);
    A.byId = Object.fromEntries(A.staff.map((x) => [x.id, x]));
    A.ws = Object.fromEntries((A.must(w) || []).map((x) => [x.user_id, x]));
  };
  A.scheduled = () => A.staff.filter((s) => s.active && A.hasSchedule(s));
  A.loadSettings = async () => { A.settings = A.must(await sb.from('company_settings').select('*').eq('id', 1).single()); };
  A.getDays = async (from, to, userId) => {
    let q = sb.from('schedule_days').select('user_id,day,kind,source,note').gte('day', from).lte('day', to).order('day');
    if (userId) q = q.eq('user_id', userId);
    return A.must(await q.limit(1000));
  };
  A.getHolidays = async (from, to) => {
    let q = sb.from('holidays').select('*, holiday_assignments(user_id,works,compensatory_date)').order('holiday_date');
    if (from) q = q.gte('holiday_date', from);
    if (to) q = q.lte('holiday_date', to);
    return A.must(await q);
  };
  A.holidayMap = (list) => { const m = {}; list.forEach((h) => { (m[h.holiday_date] = m[h.holiday_date] || []).push(h); }); return m; };

  /* ---------- horas previstas (com base na escala) ---------- */
  A.dailyMin = (uid) => {
    const w = A.ws[uid];
    if (!w) return null;
    if (w.daily_minutes != null) return w.daily_minutes;
    if (w.entry_time && w.exit_time) {
      return A.toMin(w.exit_time) - A.toMin(w.entry_time) - Math.max(0, (A.toMin(w.lunch_in) ?? 0) - (A.toMin(w.lunch_out) ?? 0));
    }
    return null;
  };
  A.lunchMin = (uid) => { const w = A.ws[uid]; return w && w.lunch_out && w.lunch_in ? A.toMin(w.lunch_in) - A.toMin(w.lunch_out) : null; };
  /** Calcula horas de um funcionário com escala entre duas datas (limitado a hoje). */
  A.hoursFromSchedule = (uid, rows, from, to) => {
    const daily = A.dailyMin(uid);
    const weekly = A.ws[uid]?.weekly_minutes;
    if (daily == null) return null;
    const limit = to > A.today() ? A.today() : to;
    const worked = rows.filter((r) => r.user_id === uid && r.kind === 'trabalho' && r.day >= from && r.day <= limit).length * daily;
    const days = Math.max(0, Math.round((A.parse(limit) - A.parse(from)) / 86400000) + 1);
    const expected = weekly != null ? (weekly * days) / 7 : null;
    const saldo = expected != null ? worked - expected : null;
    return { worked, expected, saldo, extra: saldo != null ? Math.max(0, saldo) : null, deficit: saldo != null ? Math.max(0, -saldo) : null, lunch: A.lunchMin(uid) };
  };

  /* ---------- exportação ---------- */
  A.exportXLSX = (filename, sheets) => {
    const wb = XLSX.utils.book_new();
    sheets.forEach((s) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.rows), s.name.slice(0, 31)));
    XLSX.writeFile(wb, filename);
  };
  A.exportPDF = (filename, title, head, body, subtitle) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: head.length > 6 ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' });
    doc.setFontSize(14); doc.text('Attive Telecom - ' + title, 40, 40);
    doc.setFontSize(9); if (subtitle) doc.text(subtitle, 40, 56);
    doc.autoTable({ head: [head], body, startY: 70, styles: { fontSize: 8, cellPadding: 4 }, headStyles: { fillColor: [21, 32, 96] } });
    doc.save(filename);
  };
  /** Botões de exportação de uma tabela de relatório. */
  A.exportButtons = (key, getData) => `<button class="btn sm" data-exp="pdf:${key}" type="button">${A.icon('download', 14)} PDF</button><button class="btn sm" data-exp="xlsx:${key}" type="button">${A.icon('download', 14)} Excel</button>`;
  A.bindExport = (root, registry) => {
    A.$$('[data-exp]', root).forEach((b) => {
      b.onclick = () => {
        const [type, key] = b.dataset.exp.split(':');
        const d = registry[key]();
        const stamp = A.today();
        if (type === 'pdf') A.exportPDF(`${d.file}-${stamp}.pdf`, d.title, d.head, d.rows, d.subtitle);
        else A.exportXLSX(`${d.file}-${stamp}.xlsx`, [{ name: d.title, rows: [d.head, ...d.rows] }]);
      };
    });
  };

  /* ---------- autenticação ---------- */
  A.login = async (username, password) => {
    const u = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(u) || !password) throw new Error('Usuário ou senha inválidos.');
    const { error } = await sb.auth.signInWithPassword({ email: `${u}@${DOMAIN}`, password });
    if (error) throw new Error('Usuário ou senha inválidos.');
  };
  A.requestPasswordReset = async (username) => {
    const u = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(u)) throw new Error('Informe seu usuário.');
    const { error } = await sb.rpc('request_password_reset', { p_username: u });
    if (error) throw new Error('Não foi possível enviar agora. Tente novamente.');
  };
  A.loadMe = async () => {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return null;
    const { data, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    if (error || !data) return null;
    A.me = data;
    return data;
  };
  A.logout = async () => { await sb.auth.signOut(); A.me = null; location.hash = ''; location.reload(); };
  A.emailOf = (username) => `${username}@${DOMAIN}`;
})();
