#!/usr/bin/env python3
# -*- coding: utf-8 -*-

FILE = r'C:\Users\Notebook venda\Downloads\Page Attive Telecom\index.html'

with open(FILE, 'r', encoding='utf-8') as f:
    content = f.read()

# ── 1. Global: img responsivo ─────────────────────────────────────────────────
content = content.replace(
    '* { margin:0; padding:0; box-sizing:border-box; }',
    '* { margin:0; padding:0; box-sizing:border-box; }\nimg { max-width:100%; height:auto; }'
)

# ── 2. Plan-card: permitir encolher ──────────────────────────────────────────
content = content.replace(
    '  width:310px; flex-shrink:0;\n  display:flex; flex-direction:column;',
    '  width:310px; flex-shrink:1;\n  display:flex; flex-direction:column;'
)

# ── 3. Hamburger: inserir botão no nav (entre logo e nav-center) ──────────────
content = content.replace(
    '  </a>\n  <div class="nav-center">\n    <div class="nav-links">',
    '  </a>\n  <button class="nav-hamburger" id="navToggle" aria-label="Abrir menu"><span></span><span></span><span></span></button>\n  <div class="nav-center" id="navCenter">\n    <div class="nav-links">'
)

# ── 4. Substituir o @media existente por versão completa ─────────────────────
OLD_MEDIA = """@media(max-width:900px){
  .topbar { padding:6px 14px; flex-wrap:wrap; gap:8px; }
  nav { padding:0 14px; }
  .nav-links { display:none; }
  .nav-sec { display:none; }
  .plans-section { padding:30px 16px; }
  .plans-grid { gap:16px; }
  .selfservice-html { padding:30px 20px; }
  .selfservice-btns { gap:16px; }
  .selfservice-btn { padding:20px 28px; min-width:160px; }
  .features-section { padding:30px 16px; }
  .selfservice-section { padding:30px 16px 50px; }
  .footer-grid { grid-template-columns:1fr; gap:30px; }
  .footer-col-contact { margin-top:10px; }
  footer { padding:40px 24px 0; }
}"""

NEW_MEDIA = """/* ── HAMBURGER ──────────────────────────────────────────────────────────── */
.nav-hamburger {
  display:none; flex-direction:column; justify-content:center; gap:5px;
  background:transparent; border:none; cursor:pointer;
  padding:8px; border-radius:6px; flex-shrink:0;
}
.nav-hamburger span {
  display:block; width:24px; height:2px;
  background:#fff; border-radius:2px; transition:all .28s ease;
}
.nav-hamburger.active span:nth-child(1) { transform:translateY(7px) rotate(45deg); }
.nav-hamburger.active span:nth-child(2) { opacity:0; transform:scaleX(0); }
.nav-hamburger.active span:nth-child(3) { transform:translateY(-7px) rotate(-45deg); }

/* ── TABLET (≤1024px) ───────────────────────────────────────────────────── */
@media(max-width:1024px){
  .topbar { padding:6px 20px; }
  nav { padding:0 20px; }
  .plans-section { padding:40px 24px 48px; }
  .map-section { padding:40px 24px 48px; }
  .features-section { padding:36px 24px; }
  .selfservice-section { padding:36px 24px 60px; }
  footer { padding:50px 36px 0; }
  /* 2 cards por linha em tablet */
  .plan-card { width:calc(50% - 12px); }
}

/* ── MOBILE (≤768px) ────────────────────────────────────────────────────── */
@media(max-width:768px){
  /* TopBar */
  .topbar { padding:8px 14px; flex-wrap:wrap; gap:6px; }
  .topbar-left { gap:6px; flex-wrap:wrap; }
  .topbar-right { flex-wrap:wrap; gap:6px; width:100%; justify-content:flex-end; }
  .btn-topbar { padding:6px 12px; font-size:12px; }
  .topbar-suporte { font-size:11px; }
  .btn-wpp, .btn-boleto { padding:5px 10px; font-size:12px; }
  /* Esconder email na topbar para economizar espaço */
  .topbar-right > .topbar-suporte:nth-child(2) { display:none; }

  /* Nav */
  nav { padding:0 14px; height:60px; }
  .nav-logo svg { height:80px; }
  .nav-hamburger { display:flex; }
  .nav-center {
    display:none; flex-direction:column;
    position:fixed; top:60px; left:0; right:0;
    background:var(--blue-nav);
    padding:16px 20px 22px; gap:4px;
    box-shadow:0 8px 24px rgba(0,0,0,.4);
    z-index:99;
  }
  .nav-center.open { display:flex; }
  .nav-links { flex-direction:column; gap:2px; }
  .nav-sec { flex-direction:column; gap:2px; }
  .nav-divider { display:none; }
  .nav-link, .nav-link-sec { padding:10px 14px; font-size:14px; border-radius:6px; }
  .btn-area { margin-left:0; justify-content:center; margin-top:6px; }

  /* Plans */
  .plans-section { padding:28px 14px 32px; }
  .plans-grid { gap:16px; flex-direction:column; align-items:center; }
  .plan-card { width:100%; max-width:400px; }
  .plan-card:hover,
  .plan-featured:hover { transform:none; box-shadow:0 8px 32px rgba(0,0,0,.22); }

  /* Map */
  .map-section { padding:28px 14px 36px; }
  .map-title-pill { font-size:14px; padding:10px 20px; }

  /* Features */
  .features-section { padding:26px 14px; }

  /* Selfservice */
  .selfservice-section { padding:26px 14px 40px; }
  .selfservice-html { padding:28px 18px; }
  .selfservice-title { font-size:20px; margin-bottom:22px; }
  .selfservice-btns { gap:14px; flex-direction:column; align-items:center; }
  .selfservice-btn { padding:18px 28px; min-width:0; width:100%; max-width:300px; font-size:14px; }

  /* Footer */
  footer { padding:32px 16px 0; }
  .footer-grid { grid-template-columns:1fr; gap:28px; }
  .footer-bottom { flex-direction:column; gap:8px; text-align:center; }
}

/* ── MOBILE PEQUENO (≤480px) ────────────────────────────────────────────── */
@media(max-width:480px){
  /* TopBar: esconder elementos secundários */
  .topbar-left .btn-topbar:last-child { display:none; }
  .btn-boleto { display:none; }
  .topbar-icons { gap:4px; }

  /* Nav */
  nav { height:56px; }
  .nav-logo svg { height:68px; }
  .nav-center { top:56px; }

  /* Plans */
  .plans-section { padding:18px 10px 22px; }
  .plan-card { max-width:100%; border-radius:14px; }
  .plan-speed-num { font-size:54px; }
  .plan-header { padding:16px 16px 12px; }
  .plan-body { padding:12px 14px 4px; }
  .plan-divider { margin:10px 14px 10px; }
  .btn-contratar { margin:auto 14px 0; padding:11px; font-size:13px; }
  .price-img { max-width:88%; }

  /* Map */
  .map-title-pill { font-size:13px; padding:9px 14px; flex-wrap:wrap; justify-content:center; }

  /* Selfservice */
  .selfservice-title { font-size:17px; }
  .selfservice-btn { max-width:100%; }

  /* Footer */
  footer { padding:22px 12px 0; }
  .footer-desc { font-size:12px; }
  .footer-links-col a, .footer-col-links a { font-size:13px; }
}"""

content = content.replace(OLD_MEDIA, NEW_MEDIA)

# ── 5. Script do hamburger (antes de </body>) ─────────────────────────────────
JS = """<script>
(function(){
  var btn  = document.getElementById('navToggle');
  var menu = document.getElementById('navCenter');
  if(!btn || !menu) return;
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    menu.classList.toggle('open');
    btn.classList.toggle('active');
  });
  document.addEventListener('click', function(e){
    if(!menu.contains(e.target) && !btn.contains(e.target)){
      menu.classList.remove('open');
      btn.classList.remove('active');
    }
  });
  // Fechar ao clicar em link do menu mobile
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      menu.classList.remove('open');
      btn.classList.remove('active');
    });
  });
})();
</script>
"""

content = content.replace('</body>', JS + '</body>')

with open(FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print('Responsividade completa aplicada!')
