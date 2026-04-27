#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import re

FILE = r'C:\Users\Notebook venda\Downloads\Page Attive Telecom\index.html'

with open(FILE, 'r', encoding='utf-8') as f:
    content = f.read()

WIFI_SVG = '<svg width="11" height="11" fill="white" viewBox="0 0 24 24"><path d="M1.5 8.5a13 13 0 0121 0M5 12a9 9 0 0114 0M8.5 15.5a5 5 0 017 0M12 19h.01" stroke="white" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>'
WPP_LINK = 'https://api.whatsapp.com/send?phone=5583986825388&text=Ol%C3%A1!+Venho+do+Instagram,+pode+me+ajudar?'

new_plans = f"""<!-- PLANS -->
<section class="plans-section">
  <div class="plans-grid">

    <!-- 200MB - esquerda -->
    <div class="plan-card">
      <div class="plan-header">
        <span class="plan-speed-num">200</span>
        <div class="plan-speed-right">
          <span class="plan-mega">MEGA+</span>
          <span class="wifi-tag">
            {WIFI_SVG}
            WiFi 5 &nbsp;<span style="font-size:8px;opacity:.8;">100% FIBRA</span>
          </span>
        </div>
      </div>
      <div class="plan-body">
        <div class="plan-label">Canais de Streaming</div>
        <div class="plan-streaming" style="gap:12px; align-items:center; justify-content:center; flex-wrap:wrap;">
          <img src="logo-watch.svg" alt="WATCH" style="height:22px;">
          <img src="logo-universal.svg" alt="UNIVERSAL+" style="height:38px;">
        </div>
      </div>
      <div class="plan-price-label">Por</div>
      <div class="plan-price">
        <span class="price-rs">R$</span>
        <span class="price-num">70</span>
        <span class="price-dec">,00</span>
        <span class="price-mes">/mês</span>
      </div>
      <a href="{WPP_LINK}" target="_blank" class="btn-contratar">Contratar Agora</a>
    </div>

    <!-- 300MB - centro (destaque principal) -->
    <div class="plan-card plan-featured">
      <div class="plan-badge-top">LANÇAMENTO!</div>
      <div class="plan-header" style="padding-top:28px;">
        <span class="plan-speed-num">300</span>
        <div class="plan-speed-right">
          <span class="plan-mega">MEGA+</span>
          <span class="wifi-tag">
            {WIFI_SVG}
            WiFi 5 &nbsp;<span style="font-size:8px;opacity:.8;">100% FIBRA</span>
          </span>
        </div>
      </div>
      <div class="plan-body">
        <div class="plan-label">Canais de Streaming + Câmera</div>
        <div class="plan-streaming" style="gap:8px; align-items:center; justify-content:center; flex-wrap:wrap;">
          <img src="logo-watch.svg" alt="WATCH" style="height:22px;">
          <img src="logo-camera-icsee.svg" alt="Câmera &amp; iCSee" style="height:55px;">
        </div>
      </div>
      <div class="plan-price-label">Por</div>
      <div class="plan-price">
        <span class="price-rs">R$</span>
        <span class="price-num">85</span>
        <span class="price-dec">,00</span>
        <span class="price-mes">/mês</span>
      </div>
      <a href="{WPP_LINK}" target="_blank" class="btn-contratar">Contratar Agora</a>
    </div>

    <!-- 80MB - direita -->
    <div class="plan-card">
      <div class="plan-header">
        <span class="plan-speed-num">80</span>
        <div class="plan-speed-right">
          <span class="plan-mega">MEGA+</span>
          <span class="wifi-tag">
            {WIFI_SVG}
            WiFi 5 &nbsp;<span style="font-size:8px;opacity:.8;">100% FIBRA</span>
          </span>
        </div>
      </div>
      <div class="plan-body">
        <div class="plan-label">Conexão estável para sua rotina</div>
        <div class="dl-ul">
          <span>⬇ Download 80 Mbps</span><br>
          <span>⬆ Upload 40 Mbps</span>
        </div>
      </div>
      <div class="plan-price-label">Por</div>
      <div class="plan-price">
        <span class="price-rs">R$</span>
        <span class="price-num">60</span>
        <span class="price-dec">,00</span>
        <span class="price-mes">/mês</span>
      </div>
      <a href="{WPP_LINK}" target="_blank" class="btn-contratar">Contratar Agora</a>
    </div>

  </div>
</section>

"""

content = re.sub(
    r'<!-- PLANS -->.*?(?=<!-- MAP -->)',
    new_plans,
    content,
    flags=re.DOTALL
)

with open(FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print('Logos fixed!')
