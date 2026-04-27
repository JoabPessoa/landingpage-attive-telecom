#!/usr/bin/env python3
# -*- coding: utf-8 -*-

FILE = r'C:\Users\Notebook venda\Downloads\Page Attive Telecom\index.html'

with open(FILE, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Poppins to Google Fonts import
content = content.replace(
    "family=Montserrat:wght@400;500;600;700;800;900&display=swap",
    "family=Montserrat:wght@400;500;600;700;800;900&family=Poppins:wght@700&display=swap"
)

# 2. Fix .plan-featured: remove permanent scale, keep only border
content = content.replace(
    ".plan-featured { border:3px solid var(--cyan); transform:scale(1.04); }",
    ".plan-featured { border:3px solid var(--cyan); }"
)

# 3. Fix .plan-featured:hover: same scale as regular cards
content = content.replace(
    ".plan-featured:hover { transform:scale(1.09); }",
    ".plan-featured:hover { transform:scale(1.05); box-shadow:0 16px 48px rgba(0,0,0,.35); }"
)

# 4. Change .price-num to Poppins 96px bold
content = content.replace(
    ".price-num { font-size:52px; font-weight:900; color:#00AFDB; line-height:1; }",
    ".price-num { font-family:'Poppins',sans-serif; font-size:96px; font-weight:700; color:#00AFDB; line-height:1; }"
)

# 5. Add .plan-divider CSS (insert before .plan-price-label rule)
content = content.replace(
    ".plan-price-label { font-size:12px; color:#666; text-align:center; }",
    ".plan-divider { height:1px; background:#00AFDB; margin:10px 20px 14px; opacity:0.4; }\n.plan-price-label { font-size:12px; color:#666; text-align:center; }"
)

# 6. Insert divider before each plan-price-label in the HTML
content = content.replace(
    '      <div class="plan-price-label">Por</div>',
    '      <div class="plan-divider"></div>\n      <div class="plan-price-label">Por</div>'
)

# 7. Add email as plain text in topbar after the Suporte span
content = content.replace(
    '    <span class="topbar-suporte">Suporte | <strong>(83) 98682-5388</strong></span>',
    '    <span class="topbar-suporte">Suporte | <strong>(83) 98682-5388</strong></span>\n    <span class="topbar-suporte" style="font-size:12px;opacity:.75;">contato@attivetelecom.com.br</span>'
)

with open(FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print('Done!')
