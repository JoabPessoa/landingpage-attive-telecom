/* global A */
(function () {
  'use strict';
  const esc = A.esc;
  const loading = (root) => { root.innerHTML = '<div class="loading"><span class="spinner"></span>Carregando…</div>'; };
  const COLORS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d', '#ea580c', '#475569'];
  const num = (v) => (v === '' || v == null ? null : Number(v));

  /* =====================================================================
     REGISTRO DE HORAS
     ===================================================================== */
  const hf = { from: '', to: '', user: '', status: '' };
  const monthFrom = () => A.monthStart(A.today());

  async function loadLogs() {
    let q = A.sb.from('hour_logs').select('*').order('work_date', { ascending: false }).limit(500);
    if (hf.from) q = q.gte('work_date', hf.from);
    if (hf.to) q = q.lte('work_date', hf.to);
    if (hf.status) q = q.eq('status', hf.status);
    if (A.isAdmin()) { if (hf.user) q = q.eq('user_id', hf.user); } else q = q.eq('user_id', A.me.id);
    return A.must(await q);
  }
  const logRow = (l) => [A.fmt(l.work_date), A.byId[l.user_id]?.full_name || '', A.t5(l.start_time), A.t5(l.end_time), l.break_minutes, A.fmtMin(l.worked_minutes), l.activity || '', A.STATUS[l.status] || l.status];

  A.pages.horas = {
    title: 'Registro de Horas',
    async render(root) {
      if (!hf.from) { hf.from = monthFrom(); hf.to = A.monthEnd(hf.from); }
      loading(root);
      const logs = await loadLogs();
      const total = logs.reduce((a, l) => a + (l.worked_minutes || 0), 0);
      const days = new Set(logs.map((l) => l.work_date + l.user_id)).size;
      const pend = logs.filter((l) => l.status === 'registrado').length;
      const canLog = A.me.can_log_hours || A.isAdmin();
      const loggers = A.staff.filter((s) => s.active && (s.can_log_hours || s.job_role === 'registro_horas'));
      const people = A.isAdmin() ? (loggers.length ? loggers : A.staff.filter((s) => s.active)) : [];
      root.innerHTML = `
        <div class="page-head"><h2>Registro de horas<span class="sub">${A.isAdmin() ? 'Valide ou corrija os registros da equipe.' : 'Registre suas horas e acompanhe a validação.'}</span></h2>
          <div class="actions">${canLog ? '<button class="btn primary" id="hNew" type="button">Novo registro</button>' : ''}${A.exportButtons('horas')}</div></div>
        <div class="cards">
          <div class="card stat"><span class="n">${A.fmtMin(total)}</span><span class="l">Total no período</span></div>
          <div class="card stat"><span class="n">${days}</span><span class="l">Dias registrados</span></div>
          <div class="card stat"><span class="n">${days ? A.fmtMin(total / days) : '—'}</span><span class="l">Média por dia</span></div>
          <div class="card stat"><span class="n">${pend}</span><span class="l">Aguardando validação</span></div>
        </div>
        <div class="filters">
          <div><label>De</label><input type="date" id="hFrom" value="${hf.from}"></div>
          <div><label>Até</label><input type="date" id="hTo" value="${hf.to}"></div>
          ${A.isAdmin() ? `<div><label>Funcionário</label><select id="hUser"><option value="">Todos</option>${people.map((s) => `<option value="${s.id}">${esc(s.full_name)}</option>`).join('')}</select></div>` : ''}
          <div><label>Status</label><select id="hStatus"><option value="">Todos</option>${['registrado', 'validado', 'corrigido'].map((s) => `<option value="${s}">${A.STATUS[s]}</option>`).join('')}</select></div>
        </div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th>${A.isAdmin() ? '<th>Funcionário</th>' : ''}<th>Entrada</th><th>Saída</th><th>Intervalo</th><th>Total</th><th>Atividade</th><th>Status</th><th></th></tr></thead><tbody>
          ${logs.map((l) => `<tr><td>${A.DOW[A.dow(l.work_date)]} ${A.fmt(l.work_date)}</td>${A.isAdmin() ? `<td>${esc(A.byId[l.user_id]?.full_name)}</td>` : ''}<td>${A.t5(l.start_time)}</td><td>${A.t5(l.end_time)}</td><td>${l.break_minutes} min</td><td><b>${A.fmtMin(l.worked_minutes)}</b></td>
            <td>${esc(l.activity)}${l.notes ? `<div class="small muted">${esc(l.notes)}</div>` : ''}</td><td>${A.chip(l.status)}</td>
            <td style="white-space:nowrap">${A.isAdmin() ? `${l.status === 'registrado' ? `<button class="btn sm blue" data-val="${l.id}" type="button">Validar</button> ` : ''}<button class="btn sm" data-edit="${l.id}" type="button">Corrigir</button> <button class="btn sm" data-hist="${l.id}" type="button">Histórico</button>`
              : (l.status === 'registrado' ? `<button class="btn sm" data-edit="${l.id}" type="button">Editar</button>` : '')}</td></tr>`).join('') || `<tr><td colspan="9" class="empty">Nenhum registro no período.</td></tr>`}
        </tbody></table></div>`;
      A.$('#hStatus', root).value = hf.status;
      const u = A.$('#hUser', root); if (u) { u.value = hf.user; u.onchange = (e) => { hf.user = e.target.value; redo(); }; }
      const redo = () => A.pages.horas.render(root);
      A.$('#hFrom', root).onchange = (e) => { hf.from = e.target.value; redo(); };
      A.$('#hTo', root).onchange = (e) => { hf.to = e.target.value; redo(); };
      A.$('#hStatus', root).onchange = (e) => { hf.status = e.target.value; redo(); };
      const nb = A.$('#hNew', root); if (nb) nb.onclick = () => openLog(null, people, redo);
      A.$$('[data-edit]', root).forEach((b) => { b.onclick = () => openLog(logs.find((x) => x.id === b.dataset.edit), people, redo); });
      A.$$('[data-val]', root).forEach((b) => { b.onclick = async () => {
        const { error } = await A.sb.from('hour_logs').update({ status: 'validado', validated_by: A.me.id, validated_at: new Date().toISOString() }).eq('id', b.dataset.val);
        if (error) return A.toast(A.errMsg(error), 'err');
        A.toast('Registro validado.', 'ok'); redo();
      }; });
      A.$$('[data-hist]', root).forEach((b) => { b.onclick = () => openHistory('hour_logs', b.dataset.hist); });
      A.bindExport(root, { horas: () => ({ file: 'horas', title: 'Registro de horas', subtitle: `${A.fmt(hf.from)} a ${A.fmt(hf.to)}`, head: ['Data', 'Funcionário', 'Entrada', 'Saída', 'Intervalo (min)', 'Total', 'Atividade', 'Status'], rows: logs.map(logRow) }) });
    }
  };

  function openLog(log, people, done) {
    const admin = A.isAdmin();
    const m = A.modal({
      title: log ? 'Corrigir registro' : 'Novo registro de horas',
      html: `${admin ? `<label>Funcionário</label><select id="lgUser">${(people.length ? people : A.staff).map((s) => `<option value="${s.id}" ${log?.user_id === s.id ? 'selected' : ''}>${esc(s.full_name)}</option>`).join('')}</select>` : ''}
        <div class="grid2"><div><label>Data</label><input type="date" id="lgDate" value="${log?.work_date || A.today()}" max="${A.today()}"></div>
        <div><label>Intervalo (min)</label><input type="number" id="lgBreak" min="0" max="480" value="${log ? log.break_minutes : 60}"></div>
        <div><label>Entrada</label><input type="time" id="lgStart" value="${A.t5(log?.start_time)}"></div>
        <div><label>Saída</label><input type="time" id="lgEnd" value="${A.t5(log?.end_time)}"></div></div>
        <label>Atividade realizada</label><input type="text" id="lgAct" maxlength="200" value="${esc(log?.activity || '')}">
        <label>Observações</label><textarea id="lgNotes" maxlength="500">${esc(log?.notes || '')}</textarea>
        <div id="lgErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Salvar', cls: 'primary', onClick: async () => {
          const v = (id) => A.$(id, m.body).value;
          const err = (t) => { const e = A.$('#lgErr', m.body); e.textContent = t; e.hidden = false; return false; };
          const s = A.toMin(v('#lgStart')), e = A.toMin(v('#lgEnd')), br = Number(v('#lgBreak') || 0);
          if (!v('#lgDate') || s == null || e == null) return err('Informe data, entrada e saída.');
          if (e <= s) return err('A saída deve ser depois da entrada.');
          if (e - s - br <= 0) return err('O intervalo é maior que o período trabalhado.');
          const row = { work_date: v('#lgDate'), start_time: v('#lgStart'), end_time: v('#lgEnd'), break_minutes: br, activity: v('#lgAct').trim() || null, notes: v('#lgNotes').trim() || null };
          let r;
          if (log) { if (admin) row.status = 'corrigido'; r = await A.sb.from('hour_logs').update(row).eq('id', log.id); }
          else { row.user_id = admin ? v('#lgUser') : A.me.id; r = await A.sb.from('hour_logs').insert(row); }
          if (r.error) return err(/duplicate|unique/i.test(r.error.message) ? 'Já existe registro para esta data.' : A.errMsg(r.error));
          A.toast('Registro salvo.', 'ok'); done(); return true;
        }
      }]
    });
  }

  async function openHistory(entity, id) {
    const rows = A.must(await A.sb.from('audit_log').select('*').eq('entity', entity).eq('entity_id', String(id)).order('at', { ascending: false }).limit(50));
    A.modal({
      title: 'Histórico de alterações', wide: true,
      html: `<div class="list" style="margin-top:10px">${rows.map((r) => `<div class="row-item"><div class="grow"><b>${esc(r.action)}</b> · ${new Date(r.at).toLocaleString('pt-BR')} · ${esc(A.byId[r.actor]?.full_name || 'sistema')}
        <div class="small muted" style="word-break:break-word">${r.before ? 'Antes: ' + esc(JSON.stringify(r.before)) + '<br>' : ''}${r.after ? 'Depois: ' + esc(JSON.stringify(r.after)) : ''}</div></div></div>`).join('') || '<div class="empty">Sem alterações registradas.</div>'}</div>`,
      actions: [{ label: 'Fechar', cls: 'ghost' }]
    });
  }

  /* =====================================================================
     FERIADOS
     ===================================================================== */
  let holYear = new Date().getFullYear();
  A.pages.feriados = {
    title: 'Feriados',
    async render(root) {
      loading(root);
      const list = await A.getHolidays(`${holYear}-01-01`, `${holYear}-12-31`);
      const admin = A.isAdmin();
      root.innerHTML = `
        <div class="page-head"><h2>Feriados ${holYear}<span class="sub">${admin ? 'Defina quem trabalha em cada feriado e a folga compensatória.' : 'Veja quem trabalha em cada feriado.'}</span></h2>
          <div class="actions"><button class="btn" id="hyPrev" type="button">‹ ${holYear - 1}</button><button class="btn" id="hyNext" type="button">${holYear + 1} ›</button>${admin ? '<button class="btn primary" id="hNew" type="button">Novo feriado</button>' : ''}</div></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Feriado</th><th>Tipo</th><th>Empresa</th><th>Quem trabalha</th><th></th></tr></thead><tbody>
          ${list.map((h) => { const w = (h.holiday_assignments || []).filter((a) => a.works);
            return `<tr><td>${A.DOW[A.dow(h.holiday_date)]} ${A.fmt(h.holiday_date)}</td><td><b>${esc(h.name)}</b>${h.notes ? `<div class="small muted">${esc(h.notes)}</div>` : ''}</td><td>${esc(A.HTYPE[h.type])}</td><td>${h.company_open ? 'Aberta' : 'Fechada'}</td>
            <td>${w.map((a) => `<span class="chip k-trabalho" style="margin:2px">${esc(A.first(A.byId[a.user_id]?.full_name))}${a.compensatory_date ? ' · comp. ' + A.fmtShort(a.compensatory_date) : ''}</span>`).join('') || '<span class="muted">—</span>'}</td>
            <td style="white-space:nowrap">${admin ? `<button class="btn sm" data-edit="${h.id}" type="button">Editar</button> <button class="btn sm danger" data-del="${h.id}" type="button">Excluir</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Nenhum feriado cadastrado neste ano.</td></tr>'}
        </tbody></table></div>`;
      A.$('#hyPrev', root).onclick = () => { holYear--; A.pages.feriados.render(root); };
      A.$('#hyNext', root).onclick = () => { holYear++; A.pages.feriados.render(root); };
      const redo = () => A.pages.feriados.render(root);
      const nb = A.$('#hNew', root); if (nb) nb.onclick = () => openHoliday(null, redo);
      A.$$('[data-edit]', root).forEach((b) => { b.onclick = () => openHoliday(list.find((x) => x.id === b.dataset.edit), redo); });
      A.$$('[data-del]', root).forEach((b) => { b.onclick = async () => {
        if (!(await A.confirm('Excluir este feriado? Os dias vinculados na escala serão ajustados.', 'Excluir', true))) return;
        const { error } = await A.sb.from('holidays').delete().eq('id', b.dataset.del);
        if (error) return A.toast(A.errMsg(error), 'err');
        A.toast('Feriado excluído.', 'ok'); redo();
      }; });
    }
  };

  function openHoliday(h, done) {
    const staff = A.scheduled();
    const asg = {};
    (h?.holiday_assignments || []).forEach((a) => { asg[a.user_id] = a; });
    const m = A.modal({
      title: h ? 'Editar feriado' : 'Novo feriado', wide: true,
      html: `<div class="grid2"><div><label>Data</label><input type="date" id="hdDate" value="${h?.holiday_date || ''}"></div>
        <div><label>Tipo</label><select id="hdType">${Object.entries(A.HTYPE).map(([k, v]) => `<option value="${k}" ${h?.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
        <label>Nome</label><input type="text" id="hdName" maxlength="100" value="${esc(h?.name || '')}">
        <label class="check"><input type="checkbox" id="hdOpen" ${h ? (h.company_open ? 'checked' : '') : 'checked'}> A empresa funciona neste dia</label>
        <label>Observações</label><input type="text" id="hdNotes" maxlength="200" value="${esc(h?.notes || '')}">
        <div id="hdWho" style="margin-top:8px"><label>Quem trabalha neste feriado</label>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>Funcionário</th><th>Trabalha</th><th>Folga compensatória</th></tr></thead><tbody>
          ${staff.map((s) => `<tr><td>${esc(s.full_name)} <span class="small muted">${esc(A.ROLES[s.job_role])}</span></td><td><input type="checkbox" data-w="${s.id}" ${asg[s.id]?.works ? 'checked' : ''}></td><td><input type="date" data-c="${s.id}" value="${asg[s.id]?.compensatory_date || ''}"></td></tr>`).join('')}
          </tbody></table></div>
          <div style="margin-top:6px"><button class="btn sm" id="hdRot" type="button">Sugerir rodízio</button> <span class="small muted">Sugere quem trabalhou menos feriados nos últimos 12 meses.</span></div></div>
        <div id="hdErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Salvar', cls: 'primary', onClick: async () => {
          const v = (id) => A.$(id, m.body).value;
          const err = (t) => { const e = A.$('#hdErr', m.body); e.textContent = t; e.hidden = false; return false; };
          if (!v('#hdDate') || !v('#hdName').trim()) return err('Informe a data e o nome do feriado.');
          const row = { holiday_date: v('#hdDate'), name: v('#hdName').trim(), type: v('#hdType'), company_open: A.$('#hdOpen', m.body).checked, notes: v('#hdNotes').trim() || null };
          const r = h ? await A.sb.from('holidays').update(row).eq('id', h.id).select('id').single() : await A.sb.from('holidays').insert(row).select('id').single();
          if (r.error) return err(A.errMsg(r.error));
          const id = r.data.id;
          const rows = A.$$('[data-w]', m.body).map((c) => ({ holiday_id: id, user_id: c.dataset.w, works: c.checked, compensatory_date: A.$(`[data-c="${c.dataset.w}"]`, m.body).value || null }))
            .filter((x) => x.works || x.compensatory_date);
          const d = await A.sb.from('holiday_assignments').delete().eq('holiday_id', id);
          if (d.error) return err(A.errMsg(d.error));
          if (rows.length) { const i = await A.sb.from('holiday_assignments').insert(rows); if (i.error) return err(A.errMsg(i.error)); }
          A.toast('Feriado salvo e escala atualizada.', 'ok'); done(); return true;
        }
      }]
    });
    A.$('#hdRot', m.body).onclick = async () => {
      const since = A.addDays(A.today(), -365);
      const past = A.must(await A.sb.from('holiday_assignments').select('user_id,works,holidays!inner(holiday_date)').eq('works', true).gte('holidays.holiday_date', since));
      const cnt = {}; past.forEach((p) => { cnt[p.user_id] = (cnt[p.user_id] || 0) + 1; });
      const sorted = [...staff].sort((a, b) => (cnt[a.id] || 0) - (cnt[b.id] || 0));
      const need = Math.max(1, A.settings.min_attendants || 1);
      const pick = new Set(sorted.filter((s) => s.job_role === 'atendente').slice(0, need).map((s) => s.id));
      A.$$('[data-w]', m.body).forEach((c) => { c.checked = pick.has(c.dataset.w); });
      A.toast(`Sugestão: ${[...pick].map((id) => A.first(A.byId[id].full_name)).join(', ')} (menos feriados trabalhados). Ajuste se necessário.`, 'ok');
    };
  }

  /* =====================================================================
     FUNCIONÁRIOS
     ===================================================================== */
  async function adminFn(body) {
    const { data, error } = await A.sb.functions.invoke('admin-users', { body });
    if (error) {
      let msg = error.message;
      try { const j = await error.context.json(); msg = j.error || msg; } catch (_) { /* ignore */ }
      throw new Error(msg);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }

  A.pages.funcionarios = {
    title: 'Funcionários',
    async render(root) {
      loading(root);
      await A.loadStaff();
      root.innerHTML = `
        <div class="page-head"><h2>Funcionários<span class="sub">Cadastro, jornada de trabalho e acessos.</span></h2>
          <div class="actions"><button class="btn primary" id="fNew" type="button">Novo funcionário</button>${A.exportButtons('func')}</div></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Nome</th><th>Usuário</th><th>Função</th><th>Setor</th><th>Jornada</th><th>Status</th><th></th></tr></thead><tbody>
          ${A.staff.map((s) => { const w = A.ws[s.id]; return `<tr><td><span style="display:flex;gap:8px;align-items:center">${A.avatar(s, 26)}<b>${esc(s.full_name)}</b></span></td><td>${esc(s.username)}</td><td>${esc(A.ROLES[s.job_role])}</td><td>${esc(s.sector || '')}</td>
            <td class="small">${w && w.entry_time ? `${A.t5(w.entry_time)}–${A.t5(w.exit_time)}${w.lunch_out ? ` · alm. ${A.t5(w.lunch_out)}–${A.t5(w.lunch_in)}` : ''}${w.weekly_minutes ? `<br>${A.fmtMin(w.weekly_minutes)}/sem` : ''}` : '<span class="muted">a definir</span>'}</td>
            <td>${s.active ? A.chip('aprovada', 'Ativo') : A.chip('recusada', 'Inativo')}</td>
            <td style="white-space:nowrap"><button class="btn sm" data-edit="${s.id}" type="button">Editar</button> <button class="btn sm" data-pw="${s.id}" type="button">Redefinir senha</button> ${s.id !== A.me.id ? `<button class="btn sm ${s.active ? 'danger' : 'blue'}" data-act="${s.id}" type="button">${s.active ? 'Desativar' : 'Reativar'}</button>` : ''}</td></tr>`; }).join('')}
        </tbody></table></div>`;
      const redo = () => A.pages.funcionarios.render(root);
      A.$('#fNew', root).onclick = () => openEmployee(null, redo);
      A.$$('[data-edit]', root).forEach((b) => { b.onclick = () => openEmployee(A.byId[b.dataset.edit], redo); });
      A.$$('[data-pw]', root).forEach((b) => { b.onclick = () => openReset(A.byId[b.dataset.pw]); });
      A.$$('[data-act]', root).forEach((b) => { b.onclick = async () => {
        const s = A.byId[b.dataset.act];
        if (!(await A.confirm(`${s.active ? 'Desativar' : 'Reativar'} ${s.full_name}? ${s.active ? 'O acesso será bloqueado e ele sairá da escala futura.' : ''}`, s.active ? 'Desativar' : 'Reativar', s.active))) return;
        try { await adminFn({ action: 'set_active', user_id: s.id, active: !s.active }); A.toast('Atualizado.', 'ok'); redo(); } catch (e) { A.toast(A.errMsg(e), 'err'); }
      }; });
      A.bindExport(root, { func: () => ({ file: 'funcionarios', title: 'Funcionários', head: ['Nome', 'Usuário', 'Função', 'Setor', 'Entrada', 'Saída', 'Status'], rows: A.staff.map((s) => [s.full_name, s.username, A.ROLES[s.job_role], s.sector || '', A.t5(A.ws[s.id]?.entry_time), A.t5(A.ws[s.id]?.exit_time), s.active ? 'Ativo' : 'Inativo']) }) });
    }
  };

  function openReset(s) {
    const m = A.modal({
      title: `Redefinir senha — ${s.full_name}`,
      html: `<p class="muted" style="margin:8px 0">Informe uma senha provisória. No próximo acesso, o funcionário será obrigado a trocá-la.</p>
        <label>Senha provisória (mín. 8 caracteres)</label><input type="text" id="pwNew" autocomplete="off" minlength="8"><div id="pwErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Redefinir', cls: 'primary', onClick: async () => {
        const pw = A.$('#pwNew', m.body).value;
        if (pw.length < 8) { const e = A.$('#pwErr', m.body); e.textContent = 'Mínimo de 8 caracteres.'; e.hidden = false; return false; }
        await adminFn({ action: 'reset_password', user_id: s.id, password: pw });
        A.toast('Senha redefinida.', 'ok'); return true;
      } }]
    });
  }

  function openEmployee(s, done) {
    const w = s ? (A.ws[s.id] || {}) : {};
    const m = A.modal({
      title: s ? 'Editar funcionário' : 'Novo funcionário', wide: true,
      html: `<div class="grid2">
        <div><label>Nome completo</label><input type="text" id="emName" maxlength="100" value="${esc(s?.full_name || '')}"></div>
        <div><label>Usuário (login)</label><input type="text" id="emUser" maxlength="30" value="${esc(s?.username || '')}" ${s ? 'disabled' : ''} autocapitalize="none" placeholder="ex.: maria_silva"></div>
        <div><label>Função</label><select id="emRole">${Object.entries(A.ROLES).map(([k, v]) => `<option value="${k}" ${s?.job_role === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div><label>Setor</label><input type="text" id="emSector" maxlength="60" value="${esc(s?.sector || '')}"></div>
        <div><label>Cor na escala</label><input type="color" id="emColor" value="${esc(s?.color || COLORS[A.staff.length % COLORS.length])}"></div>
        <div><label class="check" style="margin-top:28px"><input type="checkbox" id="emHours" ${s?.can_log_hours ? 'checked' : ''}> Pode registrar horas</label></div>
        ${s ? '' : '<div style="grid-column:1/-1"><label>Senha provisória (mín. 8 caracteres)</label><input type="text" id="emPass" autocomplete="off"></div>'}
        </div>
        <h4 style="margin:14px 0 4px">Jornada de trabalho</h4>
        <div class="grid2">
          <div><label>Entrada</label><input type="time" id="wsIn" value="${A.t5(w.entry_time)}"></div><div><label>Saída</label><input type="time" id="wsOut" value="${A.t5(w.exit_time)}"></div>
          <div><label>Saída para almoço</label><input type="time" id="wsLo" value="${A.t5(w.lunch_out)}"></div><div><label>Volta do almoço</label><input type="time" id="wsLi" value="${A.t5(w.lunch_in)}"></div>
          <div><label>Carga semanal (horas)</label><input type="number" id="wsWeek" min="0" max="60" step="0.5" value="${w.weekly_minutes ? w.weekly_minutes / 60 : ''}"></div>
        </div>
        <div id="emErr" class="form-error" hidden></div>`,
      actions: [{ label: 'Cancelar', cls: 'ghost' }, {
        label: 'Salvar', cls: 'primary', onClick: async () => {
          const v = (id) => A.$(id, m.body).value;
          const err = (t) => { const e = A.$('#emErr', m.body); e.textContent = t; e.hidden = false; return false; };
          if (!v('#emName').trim()) return err('Informe o nome.');
          const base = { full_name: v('#emName').trim(), job_role: v('#emRole'), sector: v('#emSector').trim() || null, color: v('#emColor'), can_log_hours: A.$('#emHours', m.body).checked };
          let uid = s?.id;
          if (s) {
            const r = await A.sb.from('profiles').update(base).eq('id', s.id);
            if (r.error) return err(A.errMsg(r.error));
          } else {
            const username = v('#emUser').trim().toLowerCase();
            if (!/^[a-z0-9_]{3,30}$/.test(username)) return err('Usuário: 3 a 30 caracteres (letras minúsculas, números e _).');
            if (v('#emPass').length < 8) return err('A senha provisória precisa de ao menos 8 caracteres.');
            try { const r = await adminFn({ action: 'create_user', username, password: v('#emPass'), ...base }); uid = r.user_id || r.id; } catch (e) { return err(A.errMsg(e)); }
          }
          if (!uid) { await A.loadStaff(); uid = A.staff.find((x) => x.username === v('#emUser').trim().toLowerCase())?.id; }
          const weekly = num(v('#wsWeek'));
          const e = A.toMin(v('#wsOut')), i = A.toMin(v('#wsIn'));
          const lunch = v('#wsLo') && v('#wsLi') ? A.toMin(v('#wsLi')) - A.toMin(v('#wsLo')) : 0;
          if ((v('#wsIn') || v('#wsOut')) && (e == null || i == null || e <= i)) return err('Confira entrada e saída da jornada.');
          if (uid && (v('#wsIn') || weekly)) {
            const ws = { user_id: uid, entry_time: v('#wsIn') || null, exit_time: v('#wsOut') || null, lunch_out: v('#wsLo') || null, lunch_in: v('#wsLi') || null, weekly_minutes: weekly != null ? Math.round(weekly * 60) : null, daily_minutes: i != null && e != null ? e - i - lunch : null, updated_at: new Date().toISOString() };
            const r = await A.sb.from('work_schedules').upsert(ws, { onConflict: 'user_id' });
            if (r.error) return err(A.errMsg(r.error));
          }
          A.toast(s ? 'Funcionário atualizado.' : 'Funcionário criado.', 'ok'); done(); return true;
        }
      }]
    });
  }

  /* =====================================================================
     NOTIFICAÇÕES
     ===================================================================== */
  A.pages.notificacoes = {
    title: 'Notificações',
    async render(root) {
      loading(root);
      const list = A.must(await A.sb.from('notifications').select('*').eq('user_id', A.me.id).order('created_at', { ascending: false }).limit(100));
      root.innerHTML = `
        <div class="page-head"><h2>Notificações</h2><div class="actions"><button class="btn" id="nAll" type="button">Marcar todas como lidas</button></div></div>
        <div class="list">${list.map((n) => `<div class="row-item notif ${n.read_at ? '' : 'unread'}" data-id="${n.id}" data-link="${esc(n.link || '')}" style="cursor:pointer"><div class="grow"><b>${esc(n.title)}</b><div class="small">${esc(n.body)}</div><div class="small muted">${new Date(n.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</div></div>${n.read_at ? '' : '<span class="dot" style="background:var(--orange,#f97316)"></span>'}</div>`).join('') || '<div class="empty">Nenhuma notificação.</div>'}</div>`;
      A.$('#nAll', root).onclick = async () => {
        const { error } = await A.sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', A.me.id).is('read_at', null);
        if (error) return A.toast(A.errMsg(error), 'err');
        A.refreshBell(); A.pages.notificacoes.render(root);
      };
      A.$$('.notif', root).forEach((el) => { el.onclick = async () => {
        await A.sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', el.dataset.id).is('read_at', null);
        A.refreshBell();
        if (el.dataset.link) location.hash = el.dataset.link.replace(/^#?\/?/, '#/'); else A.pages.notificacoes.render(root);
      }; });
    }
  };

  /* =====================================================================
     RELATÓRIOS
     ===================================================================== */
  const rf = { from: '', to: '', type: 'folgas' };
  A.pages.relatorios = {
    title: 'Relatórios',
    async render(root) {
      if (!rf.from) { rf.from = A.monthStart(A.today()); rf.to = A.monthEnd(rf.from); }
      root.innerHTML = `
        <div class="page-head"><h2>Relatórios<span class="sub">Gere, visualize e exporte em PDF ou Excel.</span></h2></div>
        <div class="filters">
          <div><label>Relatório</label><select id="rpType"><option value="folgas">Folgas por funcionário</option><option value="feriados">Feriados trabalhados</option><option value="trocas">Solicitações de troca</option><option value="horas">Horas trabalhadas</option><option value="escala">Escala do período</option></select></div>
          <div><label>De</label><input type="date" id="rpFrom" value="${rf.from}"></div><div><label>Até</label><input type="date" id="rpTo" value="${rf.to}"></div>
          <div><button class="btn primary" id="rpGo" type="button">Gerar</button></div></div>
        <div id="rpOut"></div>`;
      A.$('#rpType', root).value = rf.type;
      const go = async () => {
        rf.type = A.$('#rpType', root).value; rf.from = A.$('#rpFrom', root).value; rf.to = A.$('#rpTo', root).value;
        const out = A.$('#rpOut', root);
        if (!rf.from || !rf.to || rf.to < rf.from) { out.innerHTML = '<div class="form-error">Período inválido.</div>'; return; }
        out.innerHTML = '<div class="loading"><span class="spinner"></span>Gerando…</div>';
        try {
          const d = await buildReport(rf.type, rf.from, rf.to);
          out.innerHTML = `<div class="page-head" style="margin-top:14px"><h3>${esc(d.title)} · ${A.fmt(rf.from)} a ${A.fmt(rf.to)}</h3><div class="actions">${A.exportButtons('rep')}</div></div>
            <div class="table-wrap"><table class="tbl"><thead><tr>${d.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${d.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${d.head.length}" class="empty">Sem dados no período.</td></tr>`}</tbody></table></div>`;
          A.bindExport(out, { rep: () => d });
        } catch (e) { out.innerHTML = `<div class="form-error">${esc(A.errMsg(e))}</div>`; }
      };
      A.$('#rpGo', root).onclick = go;
      go();
    }
  };

  async function buildReport(type, from, to) {
    const sub = `${A.fmt(from)} a ${A.fmt(to)}`;
    const staff = A.scheduled();
    if (type === 'folgas' || type === 'escala') {
      const days = await A.getDays(from, to);
      if (type === 'folgas') {
        const rows = staff.map((s) => {
          const mine = days.filter((d) => d.user_id === s.id);
          const c = (k) => mine.filter((d) => d.kind === k && !(d.note === 'Descanso semanal')).length;
          return [s.full_name, A.ROLES[s.job_role], c('folga'), c('folga_compensatoria'), c('ferias'), c('ausencia'), c('trabalho'), mine.filter((d) => d.kind === 'folga' && ['segunda-feira', 'sábado'].includes(A.DOW_LONG[A.dow(d.day)])).length];
        });
        return { file: 'folgas', title: 'Folgas por funcionário', subtitle: sub, head: ['Funcionário', 'Função', 'Folgas', 'Compensatórias', 'Férias', 'Ausências', 'Dias de trabalho', 'Folgas seg/sáb'], rows };
      }
      return { file: 'escala', title: 'Escala do período', subtitle: sub, head: ['Data', 'Dia', ...staff.map((s) => A.first(s.full_name))], rows: [...new Set(days.map((d) => d.day))].sort().map((day) => [A.fmt(day), A.DOW[A.dow(day)], ...staff.map((s) => { const r = days.find((d) => d.user_id === s.id && d.day === day); return r ? A.KIND[r.kind] : ''; })]) };
    }
    if (type === 'feriados') {
      const hs = await A.getHolidays(from, to);
      const rows = [];
      hs.forEach((h) => {
        const w = (h.holiday_assignments || []).filter((a) => a.works);
        if (!w.length) rows.push([A.fmt(h.holiday_date), h.name, A.HTYPE[h.type], h.company_open ? 'Aberta' : 'Fechada', '—', '']);
        w.forEach((a) => rows.push([A.fmt(h.holiday_date), h.name, A.HTYPE[h.type], h.company_open ? 'Aberta' : 'Fechada', A.byId[a.user_id]?.full_name || '', a.compensatory_date ? A.fmt(a.compensatory_date) : '']));
      });
      return { file: 'feriados', title: 'Feriados trabalhados', subtitle: sub, head: ['Data', 'Feriado', 'Tipo', 'Empresa', 'Quem trabalha', 'Compensação'], rows };
    }
    if (type === 'trocas') {
      const list = A.must(await A.sb.from('time_off_requests').select('*').gte('desired_date', from).lte('desired_date', to).order('created_at', { ascending: false }));
      return { file: 'trocas', title: 'Solicitações de troca de folga', subtitle: sub, head: ['Funcionário', 'Folga atual', 'Nova data', 'Motivo', 'Status', 'Decidido por', 'Justificativa'], rows: list.map((r) => [A.byId[r.user_id]?.full_name || '', A.fmt(r.current_off_date), A.fmt(r.desired_date), r.reason, A.STATUS[r.status], A.byId[r.decided_by]?.full_name || '', r.decision_reason || '']) };
    }
    // horas
    const logs = A.must(await A.sb.from('hour_logs').select('*').gte('work_date', from).lte('work_date', to).order('work_date'));
    const byUser = {};
    logs.forEach((l) => { const o = (byUser[l.user_id] = byUser[l.user_id] || { n: 0, min: 0 }); o.n++; o.min += l.worked_minutes || 0; });
    const rows = Object.entries(byUser).map(([u, o]) => [A.byId[u]?.full_name || '', o.n, A.fmtMin(o.min), A.fmtMin(o.min / o.n)]);
    const sched = await A.getDays(from, to);
    staff.forEach((s) => { if (byUser[s.id]) return; const h = A.hoursFromSchedule(s.id, sched, from, to); if (h) rows.push([s.full_name + ' (pela escala)', sched.filter((d) => d.user_id === s.id && d.kind === 'trabalho' && d.day <= A.today()).length, A.fmtMin(h.worked), A.fmtMin(A.dailyMin(s.id))]); });
    return { file: 'horas', title: 'Horas trabalhadas', subtitle: sub, head: ['Funcionário', 'Dias', 'Total', 'Média/dia'], rows };
  }

  /* =====================================================================
     CONFIGURAÇÕES
     ===================================================================== */
  A.pages.configuracoes = {
    title: 'Configurações',
    async render(root) {
      loading(root);
      await A.loadSettings();
      const s = A.settings;
      const aud = A.must(await A.sb.from('audit_log').select('*').order('at', { ascending: false }).limit(60));
      const dows = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [7, 'Dom']];
      root.innerHTML = `
        <div class="page-head"><h2>Configurações<span class="sub">Regras usadas pelo gerador de escala e pela análise de trocas.</span></h2></div>
        <div class="card"><h3>Regras da empresa</h3>
          <label>Dias de funcionamento</label><div class="checks">${dows.map(([n, l]) => `<label class="check"><input type="checkbox" data-open="${n}" ${s.open_weekdays.includes(n) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
          <label>Dias preferidos para folga</label><div class="checks">${dows.slice(0, 6).map(([n, l]) => `<label class="check"><input type="checkbox" data-pref="${n}" ${s.preferred_off_dows.includes(n) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
          <div class="grid2"><div><label>Mínimo de técnicos disponíveis por dia</label><input type="number" id="cfMinT" min="0" max="20" value="${s.min_technicians}"></div>
            <div><label>Máximo de técnicos de folga por dia</label><input type="number" id="cfMaxT" min="0" max="20" value="${s.max_technicians_off}"></div>
            <div><label>Mínimo de atendentes por dia</label><input type="number" id="cfMinA" min="0" max="20" value="${s.min_attendants}"></div></div>
          <div id="cfErr" class="form-error" hidden></div>
          <div style="margin-top:12px"><button class="btn primary" id="cfSave" type="button">Salvar configurações</button></div></div>
        <h3 style="margin:20px 0 10px;color:var(--blue-nav)">Histórico de alterações</h3>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Item</th></tr></thead><tbody>
          ${aud.map((a) => `<tr><td class="small">${new Date(a.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td><td>${esc(A.byId[a.actor]?.full_name || 'sistema')}</td><td>${esc(a.action)}</td><td class="small">${esc(a.entity)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sem registros.</td></tr>'}
        </tbody></table></div>`;
      A.$('#cfSave', root).onclick = async () => {
        const open = A.$$('[data-open]', root).filter((c) => c.checked).map((c) => Number(c.dataset.open));
        const pref = A.$$('[data-pref]', root).filter((c) => c.checked).map((c) => Number(c.dataset.pref));
        const err = (t) => { const e = A.$('#cfErr', root); e.textContent = t; e.hidden = false; };
        if (!open.length) return err('Escolha ao menos um dia de funcionamento.');
        const row = { open_weekdays: open, preferred_off_dows: pref, min_technicians: Number(A.$('#cfMinT', root).value), max_technicians_off: Number(A.$('#cfMaxT', root).value), min_attendants: Number(A.$('#cfMinA', root).value), updated_at: new Date().toISOString() };
        const { error } = await A.sb.from('company_settings').update(row).eq('id', 1);
        if (error) return err(A.errMsg(error));
        A.$('#cfErr', root).hidden = true;
        A.toast('Configurações salvas.', 'ok'); await A.loadSettings();
      };
    }
  };

  /* =====================================================================
     MEU PERFIL
     ===================================================================== */
  A.changePasswordModal = function (forced) {
    return new Promise((resolve) => {
      const m = A.modal({
        title: forced ? 'Crie sua nova senha' : 'Alterar senha', locked: forced, noFocus: false,
        html: `${forced ? '<p class="muted" style="margin:8px 0">Por segurança, troque a senha provisória antes de continuar.</p>' : ''}
          <label>Nova senha (mín. 8 caracteres)</label><input type="password" id="npA" autocomplete="new-password">
          <label>Confirmar nova senha</label><input type="password" id="npB" autocomplete="new-password"><div id="npErr" class="form-error" hidden></div>`,
        actions: [...(forced ? [] : [{ label: 'Cancelar', cls: 'ghost', onClick: () => { resolve(false); } }]), {
          label: 'Salvar senha', cls: 'primary', onClick: async () => {
            const a = A.$('#npA', m.body).value, b = A.$('#npB', m.body).value;
            const err = (t) => { const e = A.$('#npErr', m.body); e.textContent = t; e.hidden = false; return false; };
            if (a.length < 8) return err('A senha precisa ter ao menos 8 caracteres.');
            if (a !== b) return err('As senhas não conferem.');
            const { error } = await A.sb.auth.updateUser({ password: a });
            if (error) return err(/same|different/i.test(error.message) ? 'Escolha uma senha diferente da atual.' : A.errMsg(error));
            await A.rpc('finish_password_change');
            A.me.must_change_password = false;
            A.toast('Senha alterada.', 'ok'); resolve(true); return true;
          }
        }]
      });
    });
  };

  /** Recorta a foto em quadrado e reduz (JPEG) antes de enviar. */
  async function squarePhoto(file, size) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Não foi possível ler a imagem.')); i.src = URL.createObjectURL(file); });
    const s = Math.min(img.width, img.height);
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    URL.revokeObjectURL(img.src);
    return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Falha ao processar a foto.'))), 'image/jpeg', 0.86));
  }

  A.pages.perfil = {
    title: 'Meu Perfil',
    async render(root) {
      loading(root);
      const w = A.ws[A.me.id];
      const from = A.monthStart(A.today());
      let hoursHtml = '';
      if (A.me.can_log_hours || A.me.job_role === 'registro_horas') {
        const logs = A.must(await A.sb.from('hour_logs').select('worked_minutes,work_date').eq('user_id', A.me.id).gte('work_date', from));
        const tot = logs.reduce((a, l) => a + (l.worked_minutes || 0), 0);
        hoursHtml = `<div class="card stat"><span class="n">${A.fmtMin(tot)}</span><span class="l">Horas registradas no mês</span><a href="#/horas" class="small" style="font-weight:700">Ver registros →</a></div>`;
      } else if (A.hasSchedule(A.me) && w) {
        const rows = await A.getDays(from, A.monthEnd(from), A.me.id);
        const h = A.hoursFromSchedule(A.me.id, rows, from, A.monthEnd(from));
        if (h) hoursHtml = `<div class="card stat"><span class="n">${A.fmtMin(h.worked)}</span><span class="l">Horas pela escala no mês (até hoje)</span></div>${h.extra ? `<div class="card stat"><span class="n">${A.fmtMin(h.extra)}</span><span class="l">Horas extras</span></div>` : ''}`;
      }
      root.innerHTML = `
        <div class="page-head"><h2>Meu perfil</h2><div class="actions"><button class="btn primary" id="pfPass" type="button">Alterar senha</button></div></div>
        <div class="cards"><div class="card"><div style="display:flex;gap:14px;align-items:center">${A.avatar(A.me, 72)}<div><h3 style="margin:0">${esc(A.me.full_name)}</h3><div class="muted">${esc(A.ROLES[A.me.job_role])}${A.me.sector ? ' · ' + esc(A.me.sector) : ''}</div><div class="small muted">Usuário: ${esc(A.me.username)}</div></div></div>
          ${w && w.entry_time ? `<hr style="border:0;border-top:1px solid var(--line,#e5e7eb);margin:14px 0"><div class="small"><b>Jornada:</b> ${A.t5(w.entry_time)}–${A.t5(w.exit_time)}${w.lunch_out ? ` · almoço ${A.t5(w.lunch_out)}–${A.t5(w.lunch_in)}` : ''}${w.weekly_minutes ? ` · ${A.fmtMin(w.weekly_minutes)} por semana` : ''}</div>` : ''}</div>${hoursHtml}</div>`;
      A.$('#pfPass', root).onclick = () => A.changePasswordModal(false);
      const card = A.$('.card', root);
      const box = document.createElement('div');
      box.className = 'photo-box';
      box.innerHTML = `<input type="file" id="pfFile" accept="image/jpeg,image/png,image/webp" hidden>
        <button class="btn sm" id="pfPhoto" type="button">${A.me.avatar_url ? 'Trocar foto' : 'Adicionar foto'}</button>
        ${A.me.avatar_url ? '<button class="btn sm danger" id="pfRemove" type="button">Remover foto</button>' : ''}
        <span class="small muted">Opcional. A foto aparece para os colegas.</span>`;
      card.append(box);
      A.$('#pfPhoto', root).onclick = () => A.$('#pfFile', root).click();
      A.$('#pfFile', root).onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          const blob = await squarePhoto(f, 320);
          const path = `${A.me.id}/avatar.jpg`;
          const up = await A.sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '3600' });
          if (up.error) throw up.error;
          const url = A.sb.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
          await A.rpc('set_my_avatar', { p_url: url });
          A.me.avatar_url = url; if (A.byId[A.me.id]) A.byId[A.me.id].avatar_url = url;
          A.toast('Foto atualizada.', 'ok'); A.refreshChrome(); A.pages.perfil.render(root);
        } catch (err) { A.toast(A.errMsg(err), 'err'); }
      };
      const rm = A.$('#pfRemove', root);
      if (rm) rm.onclick = async () => {
        try {
          await A.sb.storage.from('avatars').remove([`${A.me.id}/avatar.jpg`]);
          await A.rpc('set_my_avatar', { p_url: null });
          A.me.avatar_url = null; if (A.byId[A.me.id]) A.byId[A.me.id].avatar_url = null;
          A.toast('Foto removida.', 'ok'); A.refreshChrome(); A.pages.perfil.render(root);
        } catch (err) { A.toast(A.errMsg(err), 'err'); }
      };
    }
  };
})();
