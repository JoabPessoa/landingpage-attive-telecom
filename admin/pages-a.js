/* global A */
(function () {
  'use strict';
  const esc = A.esc;
  const SHORT = { trabalho: 'Trab.', folga: 'Folga', folga_compensatoria: 'Comp.', ferias: 'Férias', ausencia: 'Aus.' };
  const loading = (root) => { root.innerHTML = '<div class="loading"><span class="spinner"></span>Carregando…</div>'; };
  const timeRange = (uid) => { const w = A.ws[uid]; return w && w.entry_time && w.exit_time ? `${A.t5(w.entry_time)}–${A.t5(w.exit_time)}` : ''; };
  const lunchRange = (uid) => { const w = A.ws[uid]; return w && w.lunch_out && w.lunch_in ? `${A.t5(w.lunch_out)}–${A.t5(w.lunch_in)}` : ''; };
  const isRest = (r) => r && r.note === 'Descanso semanal';
  const nextMonday = (s) => { let d = A.addDays(s, 1); while (A.isoDow(d) !== 1) d = A.addDays(d, 1); return d; };

  /* =====================================================================
     VISÃO GERAL
     ===================================================================== */
  const reqRow = (r, canAct) => {
    const p = A.byId[r.user_id];
    return `<div class="mrow">${A.avatar(p, 40)}<div class="grow"><b>${esc(p?.full_name)}</b><span class="small muted">${A.DOW[A.dow(r.current_off_date)]} ${A.fmtShort(r.current_off_date)} → ${A.DOW[A.dow(r.desired_date)]} ${A.fmtShort(r.desired_date)} · ${esc(r.reason)}</span></div>
      ${canAct && r.status === 'pendente' ? `<span class="rb"><button class="rbtn ok" data-ok="${r.id}" type="button" aria-label="Aprovar">✓</button><button class="rbtn no" data-no="${r.id}" type="button" aria-label="Recusar">✕</button></span>` : A.chip(r.status)}</div>`;
  };

  A.pages['visao-geral'] = {
    title: 'Início',
    async render(root) {
      loading(root);
      const admin = A.isAdmin();
      const today = A.today();
      let rq = A.sb.from('time_off_requests').select('*').order('created_at', { ascending: false }).limit(60);
      if (!admin) rq = rq.eq('user_id', A.me.id);
      const [reqs, nt, hols] = await Promise.all([rq, A.sb.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', A.me.id).is('read_at', null), A.getHolidays(today, A.addDays(today, 150))]);
      if (reqs.error) throw reqs.error;
      const all = reqs.data;
      const pend = all.filter((r) => r.status === 'pendente');
      const recent = [...pend, ...all.filter((r) => r.status !== 'pendente')].slice(0, 5);
      const active = A.staff.filter((s) => s.active);
      const d = new Date();
      const ws = A.weekStart(today);
      const holDays = new Set(hols.map((h) => h.holiday_date));
      const week = Array.from({ length: 7 }, (_, i) => A.addDays(ws, i));
      const items = A.menuItems().filter((m) => m.id !== 'visao-geral');
      const stack = active.slice(0, 5);
      root.innerHTML = `
        <div class="home-grid">
          <div class="home-main">
            <div class="home-title-row"><div class="home-title"><h2>Bem-vindo(a) de volta, ${esc(A.first(A.me.full_name))}!</h2><p>${A.DOW_LONG[d.getDay()]}, ${d.getDate()} de ${A.MONTHS[d.getMonth()]} de ${d.getFullYear()}</p></div>${A.hasSchedule(A.me) ? '<button class="btn primary" id="ovReq" type="button">' + A.icon('swap', 16) + ' Solicitar troca de folga</button>' : ''}</div>
            <div class="pastel">
              <a class="pc y" href="#/${admin ? 'solicitacoes' : 'minhas-folgas'}"><span>${admin ? 'Solicitações pendentes' : 'Minhas solicitações pendentes'}</span><b>${pend.length}</b><i>${A.icon('inbox', 18)}</i></a>
              <a class="pc b" href="#/notificacoes"><span>Notificações novas</span><b>${nt.count || 0}</b><i>${A.icon('bell', 18)}</i></a>
              <a class="pc l" href="#/${admin ? 'funcionarios' : 'calendario'}"><span>Equipe ativa</span><b>${active.length}</b><i>${A.icon('users', 18)}</i></a>
            </div>
            <div class="two">
              <section><div class="sec-head"><h3>${admin ? 'Pedidos de troca de folga' : 'Meus pedidos de troca'}</h3><a class="link" href="#/${admin ? 'solicitacoes' : 'minhas-folgas'}">Ver todos</a></div>
                <div class="mlist">${recent.map((r) => reqRow(r, admin)).join('') || '<div class="mrow empty-row">Nenhum pedido por enquanto.</div>'}</div></section>
              <section><div class="sec-head"><h3>Equipe</h3>${admin ? '<a class="link" href="#/funcionarios">Ver todos</a>' : ''}</div>
                <div class="team-card"><div class="big">${active.length}</div><span class="small muted">pessoas ativas</span>
                  <div class="stack">${stack.map((s) => A.avatar(s, 38)).join('')}${active.length > stack.length ? `<span class="more">+${active.length - stack.length}</span>` : ''}</div></div></section>
            </div>
            <div class="sec-head" style="margin-top:28px"><h3>Acesso rápido</h3></div>
            <div class="tiles">${items.map((m) => `<a class="tile" href="#/${m.id}"><span class="tile-ico">${A.icon(m.icon, 22)}</span><span class="tile-tx"><b>${esc(m.label)}</b><span>${esc(m.desc || '')}</span></span></a>`).join('')}</div>
          </div>
          <aside class="side-panel">
            <div class="me-card"><span class="me-av">${A.avatar(A.me, 92)}<i class="online"></i></span><h3>${esc(A.me.full_name)}</h3><span class="muted">${esc(A.ROLES[A.me.job_role])}${A.me.sector ? ' · ' + esc(A.me.sector) : ''}</span>
              <a class="btn sm" href="#/perfil">${A.me.avatar_url ? 'Meu perfil' : 'Adicionar minha foto'}</a></div>
            <div class="sec-head"><h3>Agenda</h3><a class="link" href="#/feriados">Ver todos</a></div>
            <div class="wk">${week.map((day) => `<span class="${day === today ? 'on' : ''} ${holDays.has(day) ? 'hol' : ''}"><small>${A.DOW[A.dow(day)]}</small><b>${Number(day.slice(8))}</b></span>`).join('')}</div>
            <div class="agenda">${hols.slice(0, 3).map((h) => `<div class="ag"><span class="ag-ico">${A.icon('flag', 18)}</span><div class="grow"><b>${esc(h.name)}</b><span class="small muted">${A.DOW[A.dow(h.holiday_date)]}, ${A.fmt(h.holiday_date)} · ${esc(A.HTYPE[h.type])}</span></div></div>`).join('') || '<div class="ag"><div class="grow small muted">Nenhum feriado cadastrado à frente.</div></div>'}</div>
            <a class="btn block pill-dark" href="#/calendario">Abrir calendário</a>
          </aside>
        </div>`;
      const rb = A.$('#ovReq', root);
      if (rb) rb.onclick = () => A.openRequestModal(() => A.pages['visao-geral'].render(root));
      bindDecide(root, recent, () => A.pages['visao-geral'].render(root));
    }
  };

  /* =====================================================================
     CALENDÁRIO DE ESCALAS
     ===================================================================== */
  const cal = { view: 'month', cursor: A.today(), f: { user: '', sector: '', role: '', kind: '' } };

  async function loadCalendar(from, to) {
    const [rows, hols, reqs] = await Promise.all([A.getDays(from, to), A.getHolidays(from, to), A.rpc('calendar_requests', { p_from: from, p_to: to })]);
    const map = {};
    rows.forEach((r) => { map[r.user_id + '|' + r.day] = r; });
    const reqMap = {};
    (reqs || []).forEach((q) => {
      [q.current_off_date, q.desired_date].forEach((d) => { (reqMap[q.user_id + '|' + d] = reqMap[q.user_id + '|' + d] || []).push(q); });
    });
    return { map, hm: A.holidayMap(hols), reqMap };
  }

  function visibleStaff() {
    return A.scheduled().filter((s) => (!cal.f.user || s.id === cal.f.user) && (!cal.f.sector || s.sector === cal.f.sector) && (!cal.f.role || s.job_role === cal.f.role));
  }
  function kindMatches(row, hasReq) {
    if (!cal.f.kind) return true;
    if (cal.f.kind === 'troca') return hasReq;
    return row && row.kind === cal.f.kind;
  }

  A.pages.calendario = {
    title: 'Calendário de Escalas',
    async render(root) {
      const sectors = [...new Set(A.scheduled().map((s) => s.sector).filter(Boolean))];
      root.innerHTML = `
        <div class="page-head"><h2>Calendário de escalas<span class="sub">${A.isAdmin() ? 'Clique em um dia para ver ou editar a escala.' : 'Você pode ver a escala de todos os colegas.'}</span></h2>
          <div class="actions">${A.isAdmin() ? '<button class="btn primary" id="genBtn" type="button">Gerar escala 5x2</button>' : ''}${A.hasSchedule(A.me) ? '<button class="btn primary" id="calReq" type="button">Solicitar troca de folga</button>' : ''}</div></div>
        <div class="filters">
          <div><label>Funcionário</label><select id="fUser"><option value="">Todos</option>${A.scheduled().map((s) => `<option value="${s.id}">${esc(s.full_name)}</option>`).join('')}</select></div>
          <div><label>Setor</label><select id="fSector"><option value="">Todos</option>${sectors.map((s) => `<option>${esc(s)}</option>`).join('')}</select></div>
          <div><label>Função</label><select id="fRole"><option value="">Todas</option><option value="tecnico">Técnico</option><option value="atendente">Atendente</option></select></div>
          <div><label>Situação</label><select id="fKind"><option value="">Todas</option>${Object.entries(A.KIND).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}<option value="troca">Troca de folga solicitada</option></select></div>
          <div><label>Ir para a data</label><input type="date" id="fDate"></div>
        </div>
        <div class="cal-toolbar">
          <button class="icon-btn" id="calPrev" type="button" aria-label="Anterior">‹</button>
          <button class="icon-btn" id="calNext" type="button" aria-label="Próximo">›</button>
          <button class="btn sm" id="calToday" type="button">Hoje</button>
          <div class="cal-title" id="calTitle"></div>
          <div class="seg" id="calView"><button data-v="month">Mês</button><button data-v="week">Semana</button><button data-v="day">Dia</button></div>
        </div>
        <div id="calBody"></div>
        <div class="legend"><span>No mês aparecem só as folgas; clique no dia ou use a visão Semana para ver todos.</span>${Object.entries(A.KIND).map(([k, v]) => A.chip(k, v)).join('')}${A.chip('feriado', 'Feriado')}<span>⇄ = troca de folga solicitada ou aprovada</span></div>
        <div class="legend people">${A.scheduled().map((s) => `<span class="pl">${A.dot(s.color)} ${esc(s.full_name)}</span>`).join('')}</div>`;
      A.$('#fUser', root).value = cal.f.user; A.$('#fSector', root).value = cal.f.sector; A.$('#fRole', root).value = cal.f.role; A.$('#fKind', root).value = cal.f.kind;
      const redraw = () => draw(root);
      A.$('#fUser', root).onchange = (e) => { cal.f.user = e.target.value; redraw(); };
      A.$('#fSector', root).onchange = (e) => { cal.f.sector = e.target.value; redraw(); };
      A.$('#fRole', root).onchange = (e) => { cal.f.role = e.target.value; redraw(); };
      A.$('#fKind', root).onchange = (e) => { cal.f.kind = e.target.value; redraw(); };
      A.$('#fDate', root).onchange = (e) => { if (e.target.value) { cal.cursor = e.target.value; redraw(); } };
      A.$('#calToday', root).onclick = () => { cal.cursor = A.today(); redraw(); };
      A.$('#calPrev', root).onclick = () => { move(-1); redraw(); };
      A.$('#calNext', root).onclick = () => { move(1); redraw(); };
      A.$$('#calView button', root).forEach((b) => { b.onclick = () => { cal.view = b.dataset.v; redraw(); }; });
      const cr = A.$('#calReq', root);
      if (cr) cr.onclick = () => A.openRequestModal(redraw);
      const g = A.$('#genBtn', root);
      if (g) g.onclick = () => openGenerate(redraw);
      await draw(root);
    }
  };

  function move(dir) {
    const d = A.parse(cal.cursor);
    if (cal.view === 'month') { d.setDate(1); d.setMonth(d.getMonth() + dir); cal.cursor = A.iso(d); }
    else cal.cursor = A.addDays(cal.cursor, dir * (cal.view === 'week' ? 7 : 1));
  }

  async function draw(root) {
    const body = A.$('#calBody', root);
    A.$$('#calView button', root).forEach((b) => b.classList.toggle('on', b.dataset.v === cal.view));
    body.innerHTML = '<div class="loading"><span class="spinner"></span>Carregando…</div>';
    let from, to, title;
    const c = A.parse(cal.cursor);
    if (cal.view === 'month') {
      from = A.weekStart(A.monthStart(cal.cursor)); to = A.addDays(A.weekStart(A.monthEnd(cal.cursor)), 6);
      title = `${A.MONTHS[c.getMonth()].replace(/^./, (x) => x.toUpperCase())} de ${c.getFullYear()}`;
    } else if (cal.view === 'week') {
      from = A.weekStart(cal.cursor); to = A.addDays(from, 6);
      title = `${A.fmtShort(from)} a ${A.fmt(to)}`;
    } else { from = to = cal.cursor; title = `${A.DOW_LONG[c.getDay()]}, ${A.fmt(cal.cursor)}`; }
    A.$('#calTitle', root).textContent = title;
    let data;
    try { data = await loadCalendar(from, to); } catch (e) { body.innerHTML = `<div class="form-error">${esc(A.errMsg(e))}</div>`; return; }
    if (cal.view === 'month') drawMonth(body, from, to, data);
    else if (cal.view === 'week') drawWeek(body, from, data, root);
    else drawDay(body, cal.cursor, data, root);
  }

  const chipHtml = (s, row, hasReq) => `<div class="cal-chip k-${row.kind}" style="--c:${esc(s.color)}" title="${esc(s.full_name)}: ${esc(A.KIND[row.kind])}${row.note ? ' — ' + esc(row.note) : ''}"><span>${esc(A.first(s.full_name))}</span><span class="sw">${esc(SHORT[row.kind])}${hasReq ? ' ⇄' : ''}</span></div>`;

  function drawMonth(body, from, to, data) {
    const staff = visibleStaff();
    const month = A.parse(cal.cursor).getMonth();
    const showWork = cal.f.kind === 'trabalho' || !!cal.f.user;
    let html = '<div class="cal-month">' + ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => `<div class="cal-dow">${d}</div>`).join('');
    for (let d = from; d <= to; d = A.addDays(d, 1)) {
      const hs = data.hm[d] || [];
      let chips = '', working = 0, rest = false, any = false;
      staff.forEach((s) => {
        const row = data.map[s.id + '|' + d];
        const hasReq = !!data.reqMap[s.id + '|' + d];
        if (!row) return;
        any = true;
        if (isRest(row)) { rest = true; return; }
        if (row.kind === 'trabalho') working++;
        if (row.kind === 'trabalho' && !showWork && !hasReq) return;
        if (!kindMatches(row, hasReq)) return;
        chips += chipHtml(s, row, hasReq);
      });
      const restChip = rest && !cal.f.kind ? '<div class="cal-rest">Folga<span class="lbl"> de todos</span></div>' : '';
      html += `<div class="cal-cell${A.parse(d).getMonth() !== month ? ' out' : ''}${d === A.today() ? ' today' : ''}${A.isoDow(d) === 7 ? ' sun' : ''}" data-day="${d}">
        <span class="cal-num">${Number(d.slice(8))}</span>${hs.map((h) => `<span class="cal-hol" title="${esc(h.name)}">${esc(h.name)}</span>`).join('')}${restChip}<div class="cal-chips">${chips}</div>${any && !rest && !showWork ? `<span class="cal-more">${working}<span class="lbl"> trabalhando</span></span>` : ''}</div>`;
    }
    body.innerHTML = html + '</div>';
    A.$$('.cal-cell', body).forEach((c) => { c.onclick = () => openDay(c.dataset.day, data); });
  }

  function drawWeek(body, from, data, root) {
    const staff = visibleStaff();
    const days = Array.from({ length: 7 }, (_, i) => A.addDays(from, i));
    let html = '<div class="table-wrap"><table class="week-tbl"><thead><tr><th>Funcionário</th>' + days.map((d) => `<th>${A.DOW[A.dow(d)]}<br>${A.fmtShort(d)}${(data.hm[d] || []).map((h) => `<div class="cal-hol" style="margin-top:3px">${esc(h.name)}</div>`).join('')}</th>`).join('') + '</tr></thead><tbody>';
    staff.forEach((s) => {
      html += `<tr><td class="emp" style="--c:${esc(s.color)}">${esc(s.full_name)}<span class="note">${esc(A.ROLES[s.job_role])}</span></td>`;
      days.forEach((d) => {
        const row = data.map[s.id + '|' + d];
        const reqs = data.reqMap[s.id + '|' + d];
        if (!row || !kindMatches(row, !!reqs)) { html += `<td class="cell" data-u="${s.id}" data-d="${d}"></td>`; return; }
        html += `<td class="cell" data-u="${s.id}" data-d="${d}">${A.chip(row.kind)}${row.kind === 'trabalho' && timeRange(s.id) ? `<span class="note">${timeRange(s.id)}${lunchRange(s.id) ? ' · alm. ' + lunchRange(s.id) : ''}</span>` : ''}${row.note ? `<span class="note">${esc(row.note)}</span>` : ''}${reqs ? `<span class="note">⇄ troca ${esc(A.STATUS[reqs[0].status]?.toLowerCase())}</span>` : ''}</td>`;
      });
      html += '</tr>';
    });
    if (!staff.length) html += '<tr><td colspan="8" class="empty">Nenhum funcionário para os filtros escolhidos.</td></tr>';
    body.innerHTML = html + '</tbody></table></div>';
    A.$$('td.cell', body).forEach((td) => {
      td.onclick = () => { if (A.isAdmin()) openEdit(td.dataset.u, td.dataset.d, () => draw(root)); else openDay(td.dataset.d, data); };
    });
  }

  function drawDay(body, day, data, root) {
    const staff = visibleStaff();
    const hs = data.hm[day] || [];
    body.innerHTML = `${hs.map((h) => `<div class="form-warn" style="margin:0 0 10px"><b>${esc(h.name)}</b> · ${esc(A.HTYPE[h.type])}${h.company_open ? '' : ' · empresa fechada'}</div>`).join('')}
      <div class="list">${staff.map((s) => {
        const row = data.map[s.id + '|' + day];
        const reqs = data.reqMap[s.id + '|' + day];
        if (row && !kindMatches(row, !!reqs)) return '';
        return `<div class="day-card" style="--c:${esc(s.color)}">${A.avatar(s, 38)}<div class="grow"><b>${esc(s.full_name)}</b> <span class="small muted">${esc(A.ROLES[s.job_role])}</span>
          <div class="small muted">${row?.kind === 'trabalho' ? (timeRange(s.id) ? `Expediente ${timeRange(s.id)}${lunchRange(s.id) ? ' · almoço ' + lunchRange(s.id) : ''}` : 'Horário a definir pelos administradores') : esc(row?.note || '')}${reqs ? ` · ⇄ troca ${esc(A.STATUS[reqs[0].status]?.toLowerCase())}` : ''}</div></div>
          ${row ? A.chip(row.kind) : '<span class="small muted">Sem escala</span>'}${A.isAdmin() ? `<button class="btn sm" data-edit="${s.id}" type="button">Editar</button>` : ''}</div>`;
      }).join('') || '<div class="empty">Nenhum funcionário para os filtros escolhidos.</div>'}</div>`;
    A.$$('[data-edit]', body).forEach((b) => { b.onclick = () => openEdit(b.dataset.edit, day, () => draw(root)); });
  }

  function openDay(day, data) {
    const c = A.parse(day);
    const hs = data.hm[day] || [];
    const m = A.modal({
      title: `${A.DOW_LONG[c.getDay()]}, ${A.fmt(day)}`,
      html: `${hs.map((h) => `<div class="form-warn"><b>${esc(h.name)}</b> · ${esc(A.HTYPE[h.type])}${h.company_open ? '' : ' · empresa fechada'}${h.notes ? `<div class="small">${esc(h.notes)}</div>` : ''}</div>`).join('')}
        <div class="list" style="margin-top:12px">${A.scheduled().map((s) => {
          const row = data.map[s.id + '|' + day];
          const reqs = data.reqMap[s.id + '|' + day];
          return `<div class="day-card" style="--c:${esc(s.color)}">${A.avatar(s, 34)}<div class="grow"><b>${esc(s.full_name)}</b><div class="small muted">${esc(A.ROLES[s.job_role])}${row?.kind === 'trabalho' && timeRange(s.id) ? ' · ' + timeRange(s.id) : ''}${row?.note ? ' · ' + esc(row.note) : ''}${reqs ? ` · ⇄ troca ${esc(A.STATUS[reqs[0].status]?.toLowerCase())}` : ''}</div></div>
            ${row ? A.chip(row.kind) : '<span class="small muted">Sem escala</span>'}${A.isAdmin() ? `<button class="btn sm" data-edit="${s.id}" type="button">Editar</button>` : ''}</div>`;
        }).join('')}</div>`,
      actions: [{ label: 'Fechar', cls: 'ghost' }]
    });
    A.$$('[data-edit]', m.body).forEach((b) => { b.onclick = () => { m.close(); openEdit(b.dataset.edit, day, () => draw(A.$('#content'))); }; });
  }

  async function openEdit(uid, day, done) {
    const s = A.byId[uid];
    const rows = await A.getDays(day, day, uid);
    const cur = rows[0];
    const m = A.modal({
      title: `Editar escala — ${s.full_name}`,
      html: `<p class="muted" style="margin:8px 0">${A.DOW_LONG[A.dow(day)]}, ${A.fmt(day)} · atual: ${cur ? esc(A.KIND[cur.kind]) : 'sem escala'}</p>
        ${cur && ['feriado', 'compensatoria'].includes(cur.source) ? '<div class="form-warn">Este dia veio de um feriado. Alterar aqui substitui o vínculo com o feriado.</div>' : ''}
        <label>Situação</label><select id="edKind">${Object.entries(A.KIND).map(([k, v]) => `<option value="${k}" ${cur?.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <label>Observação</label><input type="text" id="edNote" maxlength="120" value="${esc(cur?.note || '')}">
        <div id="edErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Salvar', cls: 'primary', onClick: async () => {
          const kind = A.$('#edKind', m.body).value;
          if (cur && cur.kind === kind && (cur.note || '') === A.$('#edNote', m.body).value.trim()) return true;
          if (!(await A.confirm(`Alterar ${A.fmt(day)} de ${s.full_name} para "${A.KIND[kind]}"? O funcionário será notificado.`, 'Alterar'))) return false;
          const { error } = await A.sb.from('schedule_days').upsert({ user_id: uid, day, kind, source: 'manual', note: A.$('#edNote', m.body).value.trim() || null, holiday_id: null, updated_by: A.me.id, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' });
          if (error) { const e = A.$('#edErr', m.body); e.textContent = A.errMsg(error); e.hidden = false; return false; }
          A.toast('Escala atualizada.', 'ok'); done && done(); return true;
        }
      }]
    });
  }

  async function openGenerate(done) {
    const last = A.must(await A.sb.from('schedule_days').select('day').order('day', { ascending: false }).limit(1));
    const start = nextMonday(last[0] ? last[0].day : A.today());
    const m = A.modal({
      title: 'Gerar escala 5x2', wide: true,
      html: `<p class="muted" style="margin:8px 0 4px">A escala respeita as regras dos técnicos (no máximo 1 de folga por dia, mínimo de 2 disponíveis, preferência por segundas e sábados, rodízio justo), os feriados, as folgas já aprovadas e o mínimo de atendentes. Se não houver solução, nada é gerado.</p>
        <div class="grid2"><div><label>Início (segunda-feira)</label><input type="date" id="gStart" value="${start}"></div><div><label>Fim</label><input type="date" id="gEnd" value="${A.addDays(start, 27)}"></div></div>
        <div id="gOut"></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' },
        { label: 'Simular', cls: 'blue', close: false, onClick: () => run(true) },
        { label: 'Publicar escala', cls: 'primary', close: false, onClick: () => run(false) }]
    });
    async function run(preview) {
      const out = A.$('#gOut', m.body);
      const args = { p_start: A.$('#gStart', m.body).value, p_end: A.$('#gEnd', m.body).value, p_preview: preview };
      if (!args.p_start || !args.p_end) { out.innerHTML = '<div class="form-error">Informe o período.</div>'; return false; }
      if (!preview && !(await A.confirm(`Publicar a escala de ${A.fmt(args.p_start)} a ${A.fmt(args.p_end)}? Escalas geradas anteriormente nesse período serão substituídas e todos serão notificados.`, 'Publicar'))) return false;
      out.innerHTML = '<div class="loading"><span class="spinner"></span>Calculando…</div>';
      let r;
      try { r = await A.rpc('generate_schedule', args); } catch (e) { out.innerHTML = `<div class="form-error">${esc(A.errMsg(e))}</div>`; return false; }
      if (!r.ok) {
        out.innerHTML = `<div class="form-error"><b>Não foi possível gerar sem violar as regras.</b><ul style="margin:6px 0 0 18px">${(r.conflicts || []).map((c) => `<li>${esc(c.mensagem)}</li>`).join('')}</ul></div>`;
        return false;
      }
      out.innerHTML = `<div class="${preview ? 'form-warn' : 'form-ok'}">${preview ? `Simulação de ${A.fmt(r.inicio)} a ${A.fmt(r.fim)} — nada foi publicado ainda.` : 'Escala publicada e equipe notificada.'}</div>
        <div class="table-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>Funcionário</th><th>Folgas no período</th></tr></thead><tbody>${r.resumo.map((p) => `<tr><td><b>${esc(p.nome)}</b><div class="small muted">${esc(A.ROLES[p.funcao])}</div></td><td>${p.folgas.map((f) => `<span class="chip k-${f.fixa ? 'folga_compensatoria' : 'folga'}" style="margin:2px">${A.DOW[A.dow(f.dia)]} ${A.fmtShort(f.dia)}</span>`).join('') || '—'}</td></tr>`).join('')}</tbody></table></div>
        <p class="small muted" style="margin-top:6px">Verde-água = folga já definida (feriado, troca ou ajuste manual). Verde = folga gerada.</p>`;
      if (!preview) { A.toast('Escala publicada.', 'ok'); done && done(); }
      return false;
    }
  }

  /* =====================================================================
     SOLICITAR ALTERAÇÃO DE FOLGA (formulário)
     ===================================================================== */
  A.openRequestModal = async function (onDone) {
    const today = A.today();
    const rows = (await A.getDays(today, A.addDays(today, 75), A.me.id))
      .filter((r) => r.kind === 'folga' && !['feriado', 'compensatoria'].includes(r.source) && A.isoDow(r.day) !== 7);
    if (!rows.length) { A.toast('Você não tem folgas futuras na escala publicada.', 'err'); return; }
    let timer;
    const m = A.modal({
      title: 'Solicitar alteração de folga',
      html: `<label>Data da folga atual</label><select id="rqCur">${rows.map((r) => `<option value="${r.day}">${A.DOW[A.dow(r.day)]} ${A.fmt(r.day)}</option>`).join('')}</select>
        <label>Nova data desejada</label><input type="date" id="rqDes" min="${today}">
        <label>Motivo da solicitação</label><input type="text" id="rqReason" maxlength="160" placeholder="Ex.: consulta médica, compromisso familiar">
        <label>Observações adicionais</label><textarea id="rqNotes" maxlength="500"></textarea>
        <div id="rqChk"></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Enviar solicitação', cls: 'primary', onClick: async () => {
          const reason = A.$('#rqReason', m.body).value.trim();
          const r = await A.rpc('request_time_off', { p_current: A.$('#rqCur', m.body).value, p_desired: A.$('#rqDes', m.body).value || null, p_reason: reason, p_notes: A.$('#rqNotes', m.body).value });
          if (!r.ok) { show(r); return false; }
          A.toast('Solicitação enviada. Os administradores foram avisados.', 'ok'); onDone && onDone(); return true;
        }
      }]
    });
    function show(r) {
      const box = A.$('#rqChk', m.body);
      box.innerHTML = (r.conflicts || []).length
        ? `<div class="form-error"><b>Conflitos na escala:</b><ul style="margin:6px 0 0 18px">${r.conflicts.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`
        : '<div class="form-ok">Sem conflitos na escala para essa troca.</div>';
      if ((r.warnings || []).length) box.innerHTML += `<div class="form-warn">${r.warnings.map((w) => esc(w)).join('<br>')}</div>`;
    }
    async function check() {
      const cur = A.$('#rqCur', m.body).value, des = A.$('#rqDes', m.body).value;
      if (!des) { A.$('#rqChk', m.body).innerHTML = ''; return; }
      try { show(await A.rpc('check_time_off', { p_user: A.me.id, p_current: cur, p_desired: des })); }
      catch (e) { A.$('#rqChk', m.body).innerHTML = `<div class="form-error">${esc(A.errMsg(e))}</div>`; }
    }
    const trig = () => { clearTimeout(timer); timer = setTimeout(check, 250); };
    A.$('#rqCur', m.body).onchange = trig; A.$('#rqDes', m.body).onchange = trig;
  };

  /* =====================================================================
     MINHAS FOLGAS
     ===================================================================== */
  A.pages['minhas-folgas'] = {
    title: 'Minhas Folgas',
    async render(root) {
      loading(root);
      const today = A.today();
      const [rows, reqs] = await Promise.all([
        A.getDays(today, A.addDays(today, 90), A.me.id),
        A.sb.from('time_off_requests').select('*').eq('user_id', A.me.id).order('created_at', { ascending: false }).limit(100)
      ]);
      if (reqs.error) throw reqs.error;
      const offs = rows.filter((r) => ['folga', 'folga_compensatoria', 'ferias', 'ausencia'].includes(r.kind) && !isRest(r) && A.isoDow(r.day) !== 7);
      const draw = async () => A.pages['minhas-folgas'].render(root);
      root.innerHTML = `
        <div class="page-head"><h2>Minhas folgas<span class="sub">Próximos 90 dias e suas solicitações de alteração.</span></h2>
          <div class="actions"><button class="btn primary" id="mfReq" type="button">Solicitar alteração de folga</button></div></div>
        <div class="cards">
          <div class="card"><h3>${A.icon('calendar')} Próximas folgas</h3><div class="list">${offs.map((r) => `<div class="row-item"><div class="grow"><b>${A.DOW_LONG[A.dow(r.day)]}, ${A.fmt(r.day)}</b>${r.note ? `<div class="small muted">${esc(r.note)}</div>` : ''}</div>${A.chip(r.kind)}</div>`).join('') || '<div class="empty">Nenhuma folga na escala publicada.</div>'}</div></div>
        </div>
        <h3 style="margin:18px 0 10px;color:var(--blue-nav)">Minhas solicitações</h3>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Folga atual</th><th>Nova data</th><th>Motivo</th><th>Status</th><th>Decisão</th><th></th></tr></thead><tbody>
          ${reqs.data.map((q) => `<tr><td>${A.fmt(q.current_off_date)}</td><td>${A.fmt(q.desired_date)}</td><td>${esc(q.reason)}${q.notes ? `<div class="small muted">${esc(q.notes)}</div>` : ''}</td>
            <td>${A.chip(q.status)}</td><td class="small">${q.decided_at && q.status !== 'cancelada' ? `${esc(A.byId[q.decided_by]?.full_name || '')}<br>${esc(q.decision_reason || '')}` : ''}</td>
            <td>${q.status === 'pendente' ? `<button class="btn sm danger" data-cancel="${q.id}" type="button">Cancelar</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Você ainda não fez solicitações.</td></tr>'}
        </tbody></table></div>`;
      A.$('#mfReq', root).onclick = () => A.openRequestModal(draw);
      A.$$('[data-cancel]', root).forEach((b) => {
        b.onclick = async () => {
          if (!(await A.confirm('Cancelar esta solicitação?', 'Cancelar solicitação', true))) return;
          try { await A.rpc('cancel_time_off', { p_id: b.dataset.cancel }); A.toast('Solicitação cancelada.', 'ok'); draw(); } catch (e) { A.toast(A.errMsg(e), 'err'); }
        };
      });
    }
  };

  /* =====================================================================
     SOLICITAÇÕES DE FOLGAS (administradores)
     ===================================================================== */
  const reqState = { status: 'pendente', user: '' };
  const reqCard = (r, withActions) => {
    const p = A.byId[r.user_id];
    return `<article class="req-card">
      <header>${A.avatar(p, 42)}<div class="grow"><b>${esc(p?.full_name)}</b><span class="small muted">${esc(A.ROLES[p?.job_role])} · enviada em ${new Date(r.created_at).toLocaleDateString('pt-BR')}</span></div>${A.chip(r.status)}</header>
      <div class="req-dates"><div><span class="small muted">Folga atual</span><b>${A.DOW[A.dow(r.current_off_date)]}, ${A.fmt(r.current_off_date)}</b></div><span class="req-arrow">→</span><div class="to"><span class="small muted">Nova data</span><b>${A.DOW[A.dow(r.desired_date)]}, ${A.fmt(r.desired_date)}</b></div></div>
      <p class="req-reason"><span class="small muted">Motivo</span>${esc(r.reason)}${r.notes ? `<span class="small muted" style="display:block;margin-top:2px">${esc(r.notes)}</span>` : ''}</p>
      ${r.decided_at && r.status !== 'cancelada' ? `<p class="small muted">${esc(A.STATUS[r.status])} por <b>${esc(A.byId[r.decided_by]?.full_name || '')}</b>${r.decision_reason ? ` — ${esc(r.decision_reason)}` : ''}</p>` : ''}
      ${withActions && r.status === 'pendente' ? `<footer><button class="btn ok" data-ok="${r.id}" type="button">✓ Aprovar</button><button class="btn danger" data-no="${r.id}" type="button">Recusar</button></footer>` : ''}
    </article>`;
  };
  A.pages.solicitacoes = {
    title: 'Solicitações de Folgas',
    async render(root) {
      loading(root);
      let q = A.sb.from('time_off_requests').select('*').order('created_at', { ascending: false }).limit(300);
      if (reqState.user) q = q.eq('user_id', reqState.user);
      const all = A.must(await q);
      const count = (s) => all.filter((x) => x.status === s).length;
      const list = reqState.status ? all.filter((x) => x.status === reqState.status) : all;
      const tabs = [['pendente', 'Pendentes'], ['aprovada', 'Aprovadas'], ['recusada', 'Recusadas'], ['', 'Todas']];
      root.innerHTML = `
        <div class="page-head"><h2>Solicitações de folgas<span class="sub">Funcionários pedem a troca da folga; aqui você aprova ou recusa. A escala é atualizada ao aprovar.</span></h2></div>
        <div class="toolbar"><div class="seg pills" id="rsTabs">${tabs.map(([k, l]) => `<button data-s="${k}" class="${reqState.status === k ? 'on' : ''}">${l}${k ? ` <i>${count(k)}</i>` : ''}</button>`).join('')}</div>
          <select id="rsUser" style="max-width:240px"><option value="">Todos os funcionários</option>${A.scheduled().map((s) => `<option value="${s.id}">${esc(s.full_name)}</option>`).join('')}</select></div>
        <div class="req-grid">${list.map((r) => reqCard(r, true)).join('') || '<div class="card empty" style="grid-column:1/-1">Nenhuma solicitação aqui.</div>'}</div>`;
      A.$('#rsUser', root).value = reqState.user;
      const redo = () => A.pages.solicitacoes.render(root);
      A.$$('#rsTabs button', root).forEach((b) => { b.onclick = () => { reqState.status = b.dataset.s; redo(); }; });
      A.$('#rsUser', root).onchange = (e) => { reqState.user = e.target.value; redo(); };
      bindDecide(root, all, redo);
    }
  };
  function bindDecide(root, list, redo) {
    A.$$('[data-ok]', root).forEach((b) => { b.onclick = () => decide(list.find((x) => x.id === b.dataset.ok), true, redo); });
    A.$$('[data-no]', root).forEach((b) => { b.onclick = () => decide(list.find((x) => x.id === b.dataset.no), false, redo); });
  }

  async function decide(r, approve, done) {
    const p = A.byId[r.user_id];
    let chk = null;
    if (approve) { try { chk = await A.rpc('check_time_off', { p_user: r.user_id, p_current: r.current_off_date, p_desired: r.desired_date, p_ignore: r.id }); } catch (e) { chk = { ok: false, conflicts: [A.errMsg(e)], warnings: [] }; } }
    const m = A.modal({
      title: approve ? 'Aprovar solicitação' : 'Recusar solicitação',
      html: `<p style="margin:8px 0"><b>${esc(p?.full_name)}</b> quer trocar a folga de <b>${A.fmt(r.current_off_date)}</b> para <b>${A.fmt(r.desired_date)}</b>.<br><span class="muted">Motivo: ${esc(r.reason)}${r.notes ? ' — ' + esc(r.notes) : ''}</span></p>
        ${approve ? ((chk.conflicts || []).length ? `<div class="form-error"><b>Conflitos atuais:</b><ul style="margin:6px 0 0 18px">${chk.conflicts.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>` : '<div class="form-ok">Sem conflitos: a escala pode ser atualizada.</div>') + ((chk.warnings || []).length ? `<div class="form-warn">${chk.warnings.map(esc).join('<br>')}</div>` : '') : ''}
        <label>${approve ? 'Observação (opcional)' : 'Motivo da recusa (obrigatório)'}</label><textarea id="dcReason" maxlength="300"></textarea>
        <div id="dcErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Voltar', cls: 'ghost' }, {
        label: approve ? 'Aprovar' : 'Recusar', cls: approve ? 'blue' : 'danger', onClick: async () => {
          const out = await A.rpc('decide_time_off', { p_id: r.id, p_approve: approve, p_reason: A.$('#dcReason', m.body).value });
          if (!out.ok) { const e = A.$('#dcErr', m.body); e.innerHTML = (out.conflicts || []).map(esc).join('<br>'); e.hidden = false; return false; }
          A.toast(approve ? 'Solicitação aprovada e escala atualizada.' : 'Solicitação recusada.', 'ok'); done(); return true;
        }
      }]
    });
  }
})();
