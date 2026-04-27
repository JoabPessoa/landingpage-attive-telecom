#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import re

FILE = r'C:\Users\Notebook venda\Downloads\Page Attive Telecom\index.html'

with open(FILE, 'r', encoding='utf-8') as f:
    content = f.read()

# =====================================================================
# 1. CSS CHANGES
# =====================================================================

# 1a. Replace carousel CSS with plans-grid
old_css = """.carousel-wrapper { position:relative; }
.carousel-viewport {
  overflow:hidden;
  margin:0 50px;
}
.carousel-track {
  display:flex;
  gap:24px;
  transition:transform .4s cubic-bezier(.4,0,.2,1);
  will-change:transform;
  justify-content: center;
}
/* Cards */
.plan-card {
  background:#fff; border-radius:18px; padding:0 0 20px;
  min-width:280px; max-width:310px; flex-shrink:0;
  box-shadow:0 8px 32px rgba(0,0,0,.22);
  transition:transform .3s; overflow:hidden; position:relative;
}
.plan-card:hover { transform:translateY(-5px); }"""

new_css = """.plans-grid {
  display:flex;
  gap:24px;
  justify-content:center;
  align-items:flex-start;
  flex-wrap:wrap;
}
/* Cards */
.plan-card {
  background:#fff; border-radius:18px; padding:0 0 20px;
  width:310px; flex-shrink:0;
  box-shadow:0 8px 32px rgba(0,0,0,.22);
  transition:transform .3s ease, box-shadow .3s ease; overflow:hidden; position:relative;
}
.plan-card:hover { transform:scale(1.05); box-shadow:0 16px 48px rgba(0,0,0,.35); }
.plan-featured { border:3px solid var(--cyan); transform:scale(1.04); }
.plan-featured:hover { transform:scale(1.09); }"""

content = content.replace(old_css, new_css, 1)

# 1b. Fix price colors (#222 -> #00AFDB for price elements)
content = content.replace('.price-rs { font-size:16px; font-weight:700; color:#222; }',
                           '.price-rs { font-size:16px; font-weight:700; color:#00AFDB; }')
content = content.replace('.price-num { font-size:52px; font-weight:900; color:#222; line-height:1; }',
                           '.price-num { font-size:52px; font-weight:900; color:#00AFDB; line-height:1; }')
content = content.replace('.price-dec { font-size:22px; font-weight:700; color:#222; align-self:flex-start; margin-top:10px; }',
                           '.price-dec { font-size:22px; font-weight:700; color:#00AFDB; align-self:flex-start; margin-top:10px; }')

# 1c. Center price label and price row
content = content.replace(
    '.plan-price-label { font-size:12px; color:#666; text-align:left; padding-left:20px; }',
    '.plan-price-label { font-size:12px; color:#666; text-align:center; }'
)
content = content.replace(
    '.plan-price {\n  display:flex; align-items:baseline; gap:2px;\n  padding:0 20px; margin-bottom:16px;\n}',
    '.plan-price {\n  display:flex; align-items:baseline; gap:2px; justify-content:center;\n  padding:0 20px; margin-bottom:16px;\n}'
)

# 1d. Remove carousel button/dots CSS
old_carousel_css = """\n.carousel-btn {\n  position:absolute; top:50%; transform:translateY(-50%);\n  background:rgba(255,255,255,.18); border:2px solid rgba(255,255,255,.5);\n  color:#fff; width:42px; height:42px; border-radius:50%;\n  font-size:22px; cursor:pointer; z-index:10;\n  display:flex; align-items:center; justify-content:center;\n  transition:background .2s; user-select:none;\n}\n.carousel-btn:hover { background:rgba(255,255,255,.32); }\n.carousel-btn.prev { left:0; }\n.carousel-btn.next { right:0; }\n.carousel-dots { display:flex; justify-content:center; gap:8px; margin-top:26px; }\n.dot {\n  width:10px; height:10px; border-radius:50%;\n  background:rgba(255,255,255,.3); cursor:pointer; transition:background .2s;\n  border:none;\n}\n.dot.active { background:#fff; }"""
content = content.replace(old_carousel_css, '', 1)

# 1e. Replace selfservice overlay CSS with HTML-based CSS
old_selfservice_css = """/* Invisible overlay links on service buttons */
.service-links { position:relative; }
.service-links-grid {
  display:grid; grid-template-columns:repeat(3,1fr);
  gap:16px;
  position:absolute;
  top:0; left:0; right:0; bottom:0;
  padding:44% 8% 6%;
}
.service-link { display:block; text-decoration:none; border-radius:10px; }"""

new_selfservice_css = """.selfservice-html {
  background:rgba(255,255,255,.07);
  border:1px solid rgba(255,255,255,.15);
  border-radius:18px;
  padding:50px 60px;
  text-align:center;
}
.selfservice-title {
  font-size:26px; font-weight:800; color:#fff;
  margin-bottom:36px; line-height:1.3;
}
.selfservice-btns {
  display:flex; gap:30px; justify-content:center; flex-wrap:wrap;
}
.selfservice-btn {
  display:flex; flex-direction:column; align-items:center; gap:12px;
  background:var(--orange); color:#fff;
  padding:26px 44px; border-radius:12px;
  font-size:15px; font-weight:700;
  text-decoration:none; text-align:center;
  transition:background .2s, transform .2s;
  min-width:200px;
}
.selfservice-btn:hover { background:var(--orange-dark); transform:scale(1.04); }"""

content = content.replace(old_selfservice_css, new_selfservice_css, 1)

# 1f. Update responsive CSS
content = content.replace(
    '  .plans-section { padding:30px 16px; }\n  .carousel-viewport { margin:0 36px; }',
    '  .plans-section { padding:30px 16px; }\n  .plans-grid { gap:16px; }\n  .selfservice-html { padding:30px 20px; }\n  .selfservice-btns { gap:16px; }\n  .selfservice-btn { padding:20px 28px; min-width:160px; }'
)

# =====================================================================
# 2. HTML PLANS SECTION
# =====================================================================

WATCH_SVG = """<svg width="93" height="18" viewBox="0 0 93 18" fill="none" xmlns="http://www.w3.org/2000/svg"><mask id="mask_watch_ID" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="0" y="0" width="93" height="18"><path d="M93 0H0V17.763H93V0Z" fill="white"/></mask><g mask="url(#mask_watch_ID)"><path d="M58.8978 0.886328V2.53661C58.8978 3.9292 57.769 5.05903 56.3754 5.05903H53.854C53.373 5.05903 52.9819 5.44912 52.9819 5.93116V16.891C52.9819 17.372 52.5918 17.7631 52.1098 17.7631H47.9371C47.456 17.7631 47.0649 17.373 47.0649 16.891V5.93015C47.0649 5.44912 46.6748 5.05802 46.1928 5.05802H43.6704C42.2778 5.05802 41.1479 3.9292 41.1479 2.5356V0.885317C41.1479 0.404279 41.538 0.0131836 42.0201 0.0131836H58.0237C58.5067 0.0131836 58.8978 0.40529 58.8978 0.886328Z" fill="#FF5019"/><path d="M92.9996 0.898482V16.8687C92.9996 17.3427 92.6156 17.7257 92.1426 17.7257H90.0527C89.2382 17.7257 88.5015 17.3952 87.9689 16.8627C87.4353 16.3291 87.1058 15.5924 87.1058 14.7788V12.6889C87.1058 12.215 86.7218 11.832 86.2489 11.832H82.0691C81.5951 11.832 81.2121 12.216 81.2121 12.6889V14.7788C81.2121 16.4069 79.8923 17.7267 78.2642 17.7267H76.1744C75.7004 17.7267 75.3174 17.3427 75.3174 16.8697V0.898482C75.3174 0.424518 75.7014 0.0415059 76.1744 0.0415059H78.2642C79.0788 0.0415059 79.8155 0.371967 80.3481 0.904545C80.8817 1.43814 81.2111 2.17485 81.2111 2.98837V5.07826C81.2111 5.55222 81.5951 5.93524 82.0681 5.93524H86.2479C86.7218 5.93524 87.1048 5.55121 87.1048 5.07826V2.98837C87.1048 2.17384 87.4353 1.43712 87.9679 0.904545C88.5015 0.370957 89.2382 0.0415059 90.0517 0.0415059H92.1416C92.6156 0.0404953 92.9996 0.424518 92.9996 0.898482Z" fill="#FF5019"/><path d="M65.1284 6.8216C64.5948 7.35519 64.2654 8.0919 64.2654 8.90542C64.2654 9.71894 64.5948 10.4556 65.1284 10.9892C65.662 11.5228 66.3987 11.8523 67.2122 11.8523H70.1601C70.9746 11.8523 71.7103 12.1817 72.2439 12.7153C72.7775 13.2489 73.107 13.9856 73.107 14.7991V16.8809C73.107 17.3549 72.723 17.7379 72.25 17.7379L67.2122 17.746C66.1784 17.746 65.186 17.5681 64.2644 17.2427C61.752 16.3544 59.7602 14.3636 58.8729 11.8513C58.5475 10.9296 58.3696 9.93723 58.3696 8.9034C58.3696 7.86957 58.5475 6.87718 58.8729 5.95553C59.3176 4.69937 60.0371 3.57358 60.9598 2.65092C61.8824 1.72825 63.0082 1.00872 64.2644 0.564062C65.186 0.238654 66.1784 0.060791 67.2122 0.060791H72.25C72.723 0.060791 73.107 0.444813 73.107 0.917767V3.00765C73.107 4.6357 71.7872 5.95553 70.1591 5.95553H67.2112C66.3987 5.95755 65.661 6.28801 65.1284 6.8216Z" fill="#FF5019"/><path d="M44.6113 16.9445C44.6123 17.3942 44.2444 17.762 43.7947 17.762H40.3597C39.1865 17.762 38.1718 17.0789 37.6938 16.0895L37.6918 16.0865L37.6443 15.9834L37.6403 15.9733V15.9713L37.6322 15.9541L37.3987 15.4478L35.7464 11.842L34.9167 10.0311C34.7298 9.62278 34.1497 9.62278 33.9617 10.0311L33.131 11.842L31.4787 15.4478L31.2463 15.9541L31.2382 15.9713V15.9733L31.2332 15.9834L31.1857 16.0855V16.0885C30.9451 16.5837 30.5712 17.0021 30.1114 17.2961C29.6516 17.5902 29.1049 17.761 28.5177 17.761H25.1313C24.7098 17.761 24.3349 17.4609 24.2763 17.0445C24.2662 16.9707 24.2632 16.898 24.2692 16.8272C24.2773 16.7272 24.3096 16.6302 24.3551 16.5402L31.8031 1.61289C32.2933 0.655869 33.2897 0 34.4397 0C35.5898 0 36.5852 0.654858 37.0753 1.61289L37.1077 1.67656L44.5203 16.5362C44.5799 16.6554 44.6113 16.7878 44.6113 16.9212V16.9445Z" fill="#FF5019"/><path d="M29.5555 0.861018C29.5555 0.995425 29.5242 1.12882 29.4636 1.25009L21.9438 16.1875C21.8074 16.4392 21.6356 16.6686 21.4345 16.8687C20.8999 17.4033 20.1611 17.7337 19.3446 17.7337C18.7504 17.7337 18.1966 17.5579 17.7327 17.2557C17.5599 17.1435 17.4002 17.0132 17.2547 16.8687C17.0384 16.6514 16.8545 16.3998 16.713 16.1239L15.2831 13.2619C15.0769 12.8506 14.4898 12.8496 14.2816 13.2609L12.8092 16.1865C12.6727 16.4382 12.4999 16.6676 12.2998 16.8677C12.1543 17.0122 11.9946 17.1425 11.8218 17.2547C11.359 17.5569 10.8052 17.7327 10.2099 17.7327C9.39338 17.7327 8.65464 17.4012 8.12004 16.8677C7.90277 16.6504 7.71884 16.3987 7.57837 16.1229L0.0555821 1.07829C0.0222328 1.01058 0 0.936811 0 0.861018C0 0.385033 0.384022 0 0.860007 0H4.29902C4.89325 0 5.44705 0.175842 5.91192 0.478006C6.08473 0.590181 6.24339 0.720546 6.38891 0.86607C6.60619 1.08234 6.79011 1.33397 6.93059 1.60986L9.70868 7.16605C9.91585 7.57837 10.504 7.57837 10.7102 7.16605L11.4721 5.64209L9.23775 1.17329C8.96893 0.633636 9.36003 0 9.96335 0H13.4347C13.7136 0 13.9834 0.0384022 14.2391 0.111164C14.7323 0.250625 15.1729 0.514387 15.5246 0.86607C15.7419 1.08234 15.9248 1.33397 16.0663 1.60986L18.8444 7.16605C19.0505 7.57837 19.6387 7.57837 19.8458 7.16605L20.4734 5.91091L22.6239 1.60986C22.8594 1.15004 23.2121 0.758949 23.6436 0.478006C24.1075 0.175842 24.6613 0 25.2565 0H28.6955C29.1705 0.00101058 29.5555 0.386043 29.5555 0.861018Z" fill="#FF5019"/></g></svg>"""

UNIVERSAL_SVG = """<svg width="85" height="46" viewBox="0 0 85 46" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M40.0536 0.0233937C37.3732 0.205464 35.0107 0.744558 32.6426 1.71442C27.2946 3.90483 22.786 8.28325 20.4481 13.5569C20.1366 14.2596 19.8012 15.1019 19.8012 15.1816C19.8012 15.2225 20.0658 15.219 22.284 15.1484L23.1876 15.1197L23.3525 14.7016C23.5831 14.1163 24.3344 12.6084 24.7371 11.9223C26.0854 9.62547 27.9461 7.51486 30.0276 5.92094C32.9013 3.72045 36.3318 2.38164 40.1037 1.98852C40.9312 1.9023 43.3074 1.902 44.1141 1.98802C48.9324 2.50185 53.3039 4.54584 56.8422 7.93926C58.9769 9.98655 60.9493 12.9238 61.9316 15.5182L62.0692 15.8816H62.6196C63.1667 15.8816 63.1699 15.8809 63.1374 15.7689C63.1195 15.7068 63.0019 15.3741 62.8761 15.0294C60.4908 8.4951 55.1857 3.34268 48.6007 1.16484C46.6901 0.532961 44.9584 0.189774 42.936 0.0421923C42.3009 -0.00417759 40.6205 -0.0151058 40.0536 0.0233937ZM59.8784 17.5345C59.1246 17.6419 58.541 17.8685 58.0087 18.2603C57.0623 18.957 56.5919 20.3279 56.894 21.5091C57.0596 22.1566 57.3585 22.6087 57.893 23.02C58.5135 23.4974 59.2042 23.8021 60.5207 24.1791C61.7541 24.5323 62.0604 24.7335 62.0604 25.1904C62.0604 25.3866 62.0345 25.444 61.8725 25.606C61.7115 25.767 61.6335 25.8026 61.3311 25.8536C60.7401 25.9533 59.8903 25.8077 59.1835 25.4856C58.8049 25.313 58.1252 24.8805 58.0049 24.7355C57.9679 24.6908 57.9114 24.6543 57.8795 24.6543C57.7872 24.6543 56.383 26.5037 56.414 26.5845C56.4673 26.7233 57.26 27.301 57.7391 27.5502C58.7533 28.0776 59.6268 28.2832 60.8573 28.284C61.5599 28.2844 61.7524 28.267 62.1356 28.1684C63.8332 27.7317 64.7692 26.5901 64.7667 24.9596C64.764 23.2025 63.7645 22.2689 61.1871 21.6163C60.1815 21.3616 59.5926 21.0259 59.5257 20.6693C59.4764 20.4065 59.6254 20.1498 59.897 20.0296C60.2171 19.888 61.0793 19.9264 61.5842 20.1047C62.0285 20.2616 62.5059 20.5003 62.8745 20.7499C63.0327 20.8571 63.1728 20.9447 63.1859 20.9447C63.204 20.9447 64.279 19.3364 64.4834 19.0036C64.5332 18.9224 63.8633 18.426 63.3369 18.1541C62.8188 17.8866 62.3226 17.7114 61.8023 17.6125C61.2954 17.5161 60.2924 17.4755 59.8784 17.5345ZM33.2695 17.5735C33.2501 17.606 32.0297 21.5396 31.416 23.548L31.2102 24.2213L31.1395 24.0493C31.1006 23.9547 30.803 23.1103 30.4782 22.1729C30.1535 21.2355 29.6625 19.8256 29.3873 19.0398L28.8869 17.6111L27.4145 17.6301C26.6046 17.6405 25.9357 17.6544 25.9278 17.661C25.92 17.6676 26.7911 20.0164 27.8636 22.8806L29.8136 28.0882L31.1181 28.1015C32.3256 28.1139 32.4251 28.1084 32.4573 28.0263C32.4933 27.9348 33.2772 25.7522 34.7396 21.6716C35.204 20.3758 35.7211 18.9343 35.8887 18.4684C36.0564 18.0025 36.1936 17.6021 36.1936 17.5786C36.1936 17.5261 33.3008 17.5211 33.2695 17.5735ZM37.3967 22.8246V28.1133H41.3068H45.2169V26.8851V25.6569H42.6854H40.1538V24.8047V23.9525H42.4096H44.6655V22.7745V21.5964H42.4096H40.1538V20.7943V19.9923H42.6352H45.1166V18.7641V17.5359H41.2567H37.3967V22.8246ZM46.9714 22.8218V28.1133H48.3249H49.6784V26.5077V24.9022L50.3601 24.9161L51.0417 24.93L51.8765 26.5205L52.7113 28.1111L54.2836 28.1122L55.8559 28.1133L55.7809 27.9988C55.4415 27.4808 53.5816 24.4442 53.5957 24.4309C53.6055 24.4216 53.7591 24.329 53.9369 24.2251C54.4328 23.9355 54.8895 23.448 55.1358 22.9456C55.4444 22.3159 55.5153 21.989 55.5149 21.1954C55.5146 20.3917 55.4311 20.0099 55.1263 19.419C54.7651 18.7186 54.1579 18.1796 53.3816 17.8704C52.6201 17.5672 52.6454 17.5694 49.691 17.5491L46.9714 17.5304V22.8218ZM22.3954 17.7237L21.9568 17.7403V22.9268V28.1133H23.3103H24.6638V22.8998V17.6863L23.7489 17.6966C23.2457 17.7023 22.6367 17.7144 22.3954 17.7237ZM17.8336 17.824L17.2947 17.8401V20.5558V23.2715L15.3271 20.631L13.3595 17.9905L12.7329 17.989C12.3883 17.9882 11.8187 18.0022 11.4671 18.0201L10.828 18.0527V23.083V28.1133H12.1564H13.4849L13.4865 25.3436C13.4879 22.8905 13.4965 22.5854 13.562 22.6742C13.6027 22.7293 14.5212 23.9756 15.6032 25.4437L17.5704 28.1129L18.761 28.1131L19.9516 28.1133V22.9499V17.7866L19.162 17.7972C18.7278 17.8031 18.13 17.8151 17.8336 17.824ZM69.3146 17.9011C69.3014 17.9346 68.4171 20.1389 67.3495 22.7995C66.2819 25.4602 65.3659 27.7446 65.3139 27.876L65.2195 28.1148L66.6302 28.1015L68.041 28.0882L68.381 27.2109L68.7212 26.3337H70.5825H72.4438L72.7839 27.2109L73.124 28.0882L74.5639 28.1015C75.943 28.1143 76.0025 28.1109 75.9744 28.0225C75.8261 27.5553 71.933 17.9648 71.8803 17.937C71.842 17.9168 71.2545 17.8867 70.5747 17.8701C69.6277 17.8471 69.3331 17.8543 69.3146 17.9011ZM8.0458 18.1393C7.60466 18.1584 7.03509 18.1771 6.78003 18.1808L6.31633 18.1876V21.0972C6.31633 24.276 6.29833 24.52 6.02658 25.0212C5.69793 25.6274 4.97767 25.9338 4.18061 25.8064C3.54702 25.7052 3.12593 25.3783 2.89539 24.8087C2.7832 24.5315 2.78199 24.5018 2.75713 21.446C2.73241 18.4048 2.73071 18.3631 2.6318 18.3631C2.38722 18.3631 0.692039 18.4431 0.36344 18.4702L0 18.5002L0.000401037 21.3391C0.000902333 24.8065 0.0408055 25.2478 0.430814 26.1001C0.795557 26.8971 1.32162 27.4431 2.08309 27.8149C3.33467 28.4261 5.28431 28.4755 6.62668 27.93C7.43307 27.6023 8.10871 26.973 8.4885 26.1958C8.98087 25.1882 9.0329 24.6706 9.01335 20.9705C9.00017 18.4738 8.98879 18.1132 8.92307 18.1092C8.88171 18.1066 8.48694 18.1202 8.0458 18.1393ZM77.1834 18.1703C77.1647 18.189 77.1495 20.4338 77.1495 23.1588V28.1133H80.7839H84.4183V26.968V25.8227L83.8088 25.79C83.4737 25.7719 82.4473 25.7572 81.5279 25.7572H79.8565V22.0283V18.2995L79.5432 18.2698C79.3708 18.2535 78.8463 18.2274 78.3776 18.2118C77.9089 18.1962 77.4562 18.1728 77.3714 18.1598C77.2868 18.1469 77.2022 18.1516 77.1834 18.1703ZM51.956 20.0776C52.3268 20.1816 52.6798 20.5037 52.7753 20.8252C52.922 21.3193 52.8131 21.8615 52.506 22.1654C52.1607 22.5073 51.747 22.5949 50.468 22.5975L49.6784 22.599V21.2956V19.9923H50.6652C51.4418 19.9923 51.7168 20.0104 51.956 20.0776ZM70.9791 22.2259C71.171 22.7482 71.4061 23.3842 71.5015 23.6392L71.675 24.1029H70.6024C70.0124 24.1029 69.5298 24.0841 69.5298 24.0611C69.5298 24.0381 69.639 23.7392 69.7726 23.3969C69.9061 23.0545 70.1461 22.4298 70.3058 22.0084C70.4655 21.5871 70.6037 21.2501 70.6131 21.2594C70.6224 21.2687 70.7871 21.7036 70.9791 22.2259ZM59.4036 31.9482V33.427H57.9498H56.4961V34.5549V35.6828H57.9498H59.4036V37.1617V38.6405H60.5558H61.708L61.7213 37.1742L61.7346 35.7079L63.2009 35.6946L64.6672 35.6813V34.5549V33.4285L63.2009 33.4152L61.7346 33.4019L61.7213 31.9356L61.708 30.4694H60.5558H59.4036V31.9482ZM19.9786 30.8829C20.0638 31.1676 20.5904 32.5041 20.8132 33.0009C22.6628 37.1264 25.8863 40.6653 29.8834 42.9586C32.6 44.5173 35.5932 45.4777 38.8504 45.8358C39.2502 45.8798 40.1638 45.9281 40.8807 45.9431C44.1812 46.0124 47.323 45.4436 50.3552 44.228C51.1833 43.896 52.8274 43.0571 53.6206 42.562C54.7635 41.8485 56.0879 40.8341 56.9222 40.0332L57.2731 39.6964L56.5185 39.6948L55.7638 39.6932L55.2951 40.0675C52.1841 42.5514 48.5721 44.0272 44.4839 44.4849C43.3777 44.6088 41.2709 44.6322 40.0641 44.5341C35.1412 44.1337 30.9619 42.3452 27.4995 39.157C25.3798 37.2051 23.4526 34.3501 22.3319 31.5013L22.0442 30.7701H20.9945H19.9448L19.9786 30.8829Z" fill="#005395"/></svg>"""

CAMERA_SVG = """<svg width="85" height="73" viewBox="0 0 85 73" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g clip-path="url(#clip0_cam)"><path d="M22.1063 22.9674C23.1572 22.9005 24.2051 23.1374 25.125 23.6499L47.8313 36.7749C48.4306 37.1201 48.9559 37.5803 49.3769 38.1291C49.7979 38.6779 50.1063 39.3045 50.2843 39.9729C50.4624 40.6412 50.5066 41.3382 50.4145 42.0237C50.3224 42.7092 50.0957 43.3698 49.7475 43.9674L45.81 50.7661C45.467 51.3642 45.0096 51.8889 44.4638 52.3103C43.9181 52.7316 43.2947 53.0413 42.6292 53.2216C41.9637 53.402 41.2693 53.4496 40.5855 53.3615C39.9016 53.2735 39.2418 53.0517 38.6438 52.7086L33.9188 50.0836C33.2047 51.2568 32.1393 52.1753 30.8738 52.7086V57.2499C30.8738 58.6423 30.3206 59.9776 29.3361 60.9622C28.3515 61.9468 27.0161 62.4999 25.6238 62.4999H12V57.2499H25.6238V52.7086C24.7692 52.3488 24.001 51.8113 23.3701 51.1317C22.7393 50.4522 22.2602 49.6462 21.9648 48.7674C21.6693 47.8885 21.5643 46.9568 21.6565 46.0341C21.7488 45.1115 22.0363 44.2191 22.5 43.4161L15.8588 39.5836C15.2572 39.2407 14.7294 38.7821 14.3058 38.2342C13.8822 37.6864 13.5712 37.0602 13.3906 36.3917C13.2101 35.7231 13.1636 35.0255 13.2538 34.3389C13.344 33.6523 13.5691 32.9903 13.9163 32.3911L17.8538 25.5924C18.2813 24.8466 18.8856 24.2171 19.6133 23.7594C20.341 23.3017 21.1701 23.0298 22.0275 22.9674M53.4225 44.5711L64.5 46.4086L62.5313 49.8211L57.2813 58.9036L55.3125 62.3161L48.1725 53.6536L53.4225 44.5711Z" fill="#00A89C"/></g><rect x="38.75" width="46" height="46" fill="url(#pattern0_cam)"/><defs><pattern id="pattern0_cam" patternContentUnits="objectBoundingBox" width="1" height="1"><use xlink:href="#image0_cam" transform="scale(0.00416667)"/></pattern><clipPath id="clip0_cam"><rect width="63" height="63" fill="white" transform="matrix(-1 0 0 1 63 9.9563)"/></clipPath><image id="image0_cam" width="240" height="240" preserveAspectRatio="none" xlink:href="data:image/png;base64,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" /></defs></svg>"""

WIFI_SVG = '<svg width="11" height="11" fill="white" viewBox="0 0 24 24"><path d="M1.5 8.5a13 13 0 0121 0M5 12a9 9 0 0114 0M8.5 15.5a5 5 0 017 0M12 19h.01" stroke="white" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>'

WPP_LINK = 'https://api.whatsapp.com/send?phone=5583986825388&text=Ol%C3%A1!+Venho+do+Instagram,+pode+me+ajudar?'

WATCH_200 = WATCH_SVG.replace('mask_watch_ID', 'mask_watch_200')
WATCH_300 = WATCH_SVG.replace('mask_watch_ID', 'mask_watch_300')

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
        <div class="plan-streaming" style="gap:14px; align-items:center; justify-content:center;">
          {WATCH_200}
          {UNIVERSAL_SVG}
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
          {WATCH_300}
          {CAMERA_SVG}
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

# =====================================================================
# 3. MAP BUTTON - make it a WhatsApp link
# =====================================================================
content = content.replace(
    '    <div class="map-title-pill">',
    f'    <a href="{WPP_LINK}" target="_blank" class="map-title-pill" style="text-decoration:none;cursor:pointer;">'
)
content = content.replace(
    '      Consulte as ofertas disponíveis para a sua região\n    </div>\n  </div>',
    '      Consulte as ofertas disponíveis para a sua região\n    </a>\n  </div>'
)

# =====================================================================
# 4. SELFSERVICE SECTION - replace SVG with HTML buttons
# =====================================================================
new_selfservice = """<!-- SELFSERVICE -->
<section class="selfservice-section">
  <div class="selfservice-inner">
    <div class="selfservice-html">
      <h2 class="selfservice-title">Autoatendimento<br>Cliente Attive</h2>
      <div class="selfservice-btns">
        <a href="https://attivetelecom.sgp.net.br/accounts/central/login" target="_blank" class="selfservice-btn">
          <svg width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Central do Assinante</span>
        </a>
        <a href="https://www.speedtest.net/" target="_blank" class="selfservice-btn">
          <svg width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Teste de Velocidade</span>
        </a>
      </div>
    </div>
  </div>
</section>

"""

content = re.sub(
    r'<!-- SELFSERVICE -->.*?(?=<!-- FOOTER -->)',
    new_selfservice,
    content,
    flags=re.DOTALL
)

# =====================================================================
# 5. REMOVE CAROUSEL JAVASCRIPT
# =====================================================================
new_script = """<script>
// No carousel JS needed
</script>
"""

content = re.sub(r'<script>.*?</script>', new_script, content, flags=re.DOTALL)

# =====================================================================
# WRITE OUTPUT
# =====================================================================
with open(FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print('Done! All changes applied.')
