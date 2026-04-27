#!/usr/bin/env python3
# -*- coding: utf-8 -*-

FILE = r'C:\Users\Notebook venda\Downloads\Page Attive Telecom\index.html'

with open(FILE, 'r', encoding='utf-8') as f:
    content = f.read()

# ── 1. CARDS MESMA ALTURA ─────────────────────────────────────────────────────
# Grid: stretch para igualar alturas
content = content.replace(
    '  display:flex;\n  gap:24px;\n  justify-content:center;\n  align-items:flex-start;\n  flex-wrap:wrap;',
    '  display:flex;\n  gap:24px;\n  justify-content:center;\n  align-items:stretch;\n  flex-wrap:wrap;'
)

# Card: coluna flex para o botão grudar no fundo
content = content.replace(
    '  background:#fff; border-radius:18px; padding:0 0 20px;\n  width:310px; flex-shrink:0;\n  box-shadow:0 8px 32px rgba(0,0,0,.22);\n  transition:transform .3s ease, box-shadow .3s ease; overflow:hidden; position:relative;',
    '  background:#fff; border-radius:18px; padding:0 0 20px;\n  width:310px; flex-shrink:0;\n  display:flex; flex-direction:column;\n  box-shadow:0 8px 32px rgba(0,0,0,.22);\n  transition:transform .3s ease, box-shadow .3s ease; overflow:hidden; position:relative;'
)

# Botão: margin-top:auto empurra para o fundo
content = content.replace(
    '  display:block; margin:0 20px;\n  background:var(--orange); color:#fff;\n  padding:12px; border-radius:8px; font-size:14px; font-weight:800;\n  text-decoration:none; text-align:center; border:none; cursor:pointer;\n  transition:background .2s;',
    '  display:block; margin:auto 20px 0;\n  background:var(--orange); color:#fff;\n  padding:12px; border-radius:8px; font-size:14px; font-weight:800;\n  text-decoration:none; text-align:center; border:none; cursor:pointer;\n  transition:background .2s;'
)

# ── 2. ESTRUTURA E ALINHAMENTO DO PREÇO ───────────────────────────────────────
# "Por" mais sutil, com espaçamento correto
content = content.replace(
    '.plan-price-label { font-size:12px; color:#666; text-align:center; }',
    '.plan-price-label { font-size:11px; color:#aaa; text-align:center; letter-spacing:.8px; text-transform:uppercase; margin-bottom:2px; }'
)

# Bloco do preço: flex-start no topo para R$ e ,00 ficarem acima do número
content = content.replace(
    '  display:flex; align-items:baseline; gap:2px; justify-content:center;\n  padding:0 20px; margin-bottom:16px;',
    '  display:flex; align-items:flex-start; gap:0; justify-content:center;\n  padding:4px 20px 0; margin-bottom:14px;'
)

# R$ — pequeno, alinhado ao topo com padding para descer junto ao número
content = content.replace(
    '.price-rs { font-size:16px; font-weight:700; color:#00AFDB; }',
    '.price-rs { font-size:19px; font-weight:700; color:#00AFDB; padding-top:13px; line-height:1; margin-right:2px; }'
)

# Número principal — Poppins 80px (ligeiramente menor para caber melhor)
content = content.replace(
    '.price-num { font-family:\'Poppins\',sans-serif; font-size:96px; font-weight:700; color:#00AFDB; line-height:1; }',
    '.price-num { font-family:\'Poppins\',sans-serif; font-size:82px; font-weight:700; color:#00AFDB; line-height:1; }'
)

# ,00 — alinhado ao topo igual ao R$
content = content.replace(
    '.price-dec { font-size:22px; font-weight:700; color:#00AFDB; align-self:flex-start; margin-top:10px; }',
    '.price-dec { font-size:20px; font-weight:700; color:#00AFDB; padding-top:13px; line-height:1; }'
)

# /mês — pequeno, alinhado ao fundo do número
content = content.replace(
    '.price-mes { font-size:13px; color:#666; margin-left:4px; }',
    '.price-mes { font-size:12px; color:#888; align-self:flex-end; padding-bottom:6px; margin-left:3px; }'
)

# ── 3. LINHA DIVISÓRIA MAIS VISÍVEL ───────────────────────────────────────────
content = content.replace(
    '.plan-divider { height:1px; background:#00AFDB; margin:10px 20px 14px; opacity:0.4; }',
    '.plan-divider { height:2px; background:#00AFDB; margin:12px 20px 12px; opacity:0.55; }'
)

# ── 4. NÚMERO "80" — AUMENTAR E CENTRALIZAR NO HEADER ────────────────────────
content = content.replace(
    '        <span class="plan-speed-num">80</span>',
    '        <span class="plan-speed-num" style="font-size:80px;">80</span>'
)

with open(FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print('fix3 aplicado!')
