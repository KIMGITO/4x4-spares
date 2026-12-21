import base64, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'
def img(name):
    ext = name.rsplit('.', 1)[1]
    mime = 'image/png' if ext == 'png' else 'image/jpeg'
    return f"data:{mime};base64," + base64.b64encode(open(D + 'img/' + name, 'rb').read()).decode()

LOGO, LOGOW = img('logo.png'), img('logo-white.png')
PAYD = D + '../../logo/payments/'
PAY = {n: 'data:image/svg+xml;base64,' + base64.b64encode(open(PAYD + n + '.svg', 'rb').read()).decode() for n in ('mpesa', 'visa', 'mastercard')}
PAYSCALE = {'mpesa': 1.5, 'visa': 0.7, 'mastercard': 1.25}  # optical balance: logos have different padding
def paylogo(n, h=20, border=True):
    b = 'border:1px solid #E5E7EB;' if border else ''
    return f'<span style="background:#fff;{b}border-radius:6px;height:{h+12}px;padding:0 8px;display:inline-flex;align-items:center"><img src="{PAY[n]}" alt="{ {"mpesa":"M-Pesa","visa":"Visa","mastercard":"Mastercard"}[n] }" style="height:{round(h*PAYSCALE[n])}px"></span>'
def paylogos(h=20, border=True, names=('mpesa', 'visa', 'mastercard')):
    return ''.join(paylogo(n, h, border) for n in names)
I = {n.rsplit('.', 1)[0]: img(n) for n in os.listdir(D + 'img') if n.endswith('.jpg')}

FONT = ''.join("@font-face{font-family:'Saira';font-weight:%s;font-style:normal;src:url(data:font/woff2;base64,%s) format('woff2')}" % (w, base64.b64encode(open(D + '../fontpkg/ex/package/files/saira-latin-%s-normal.woff2' % w,'rb').read()).decode()) for w in ('700','800'))
CSS = FONT + """
*{box-sizing:border-box}
body{margin:0;background:#F3F4F6;font-family:Inter,Arial,sans-serif;color:#141414}
a{color:inherit;text-decoration:none}
.h{font-family:Saira,Inter,sans-serif}
.wrap{max-width:1280px;margin:0 auto;padding:0 32px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:8px;font-weight:700;font-size:14px;border:0}
.btn-red{background:#E1000B;color:#fff}.btn-black{background:#141414;color:#fff}
.btn-out{background:#fff;color:#141414;border:1.5px solid #141414}.btn-wa{background:#1FAF55;color:#fff}
.btn-ghost{background:transparent;color:#E1000B}
.badge{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.04em;padding:4px 8px;border-radius:4px;color:#fff}
.b-red{background:#E1000B}.b-black{background:#141414}.b-green{background:#15803D}.b-amber{background:#B45309}
.card{background:#fff;border:1px solid #E5E7EB;border-radius:12px}
.input{white-space:nowrap;gap:8px;height:44px;border:1px solid #D1D5DB;border-radius:8px;padding:0 12px;display:flex;align-items:center;justify-content:flex-start;font-size:14px;color:#6B7280;background:#fff}
.dd{margin-left:auto;display:flex}
.lbl{font-size:12px;font-weight:600;color:#374151;margin-bottom:6px}
.muted{color:#6B7280}
.pc{background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;position:relative}
.pc .im{height:160px;background-size:contain;background-repeat:no-repeat;background-position:center}
.pc .bd{position:absolute;top:14px;left:14px}
.pc .heart{position:absolute;top:12px;right:12px}
.pc .mk{font-size:11px;font-weight:700;letter-spacing:.06em;color:#6B7280}
.pc .nm{font-size:15px;font-weight:600;line-height:1.35}
.pc .ft{font-size:12px;color:#6B7280}
.pc .st{font-size:12px;font-weight:600;color:#15803D}
.pc .pr{font-family:Saira,Inter;font-weight:800;font-size:20px;white-space:nowrap}
.pc .old{font-size:13px;color:#9CA3AF;text-decoration:line-through;margin-left:6px;white-space:nowrap;font-weight:500;font-family:Inter}
.sec-t{font-family:Saira,Inter;font-weight:800;font-size:28px;margin:0}
"""

def svg(path, size=20, color='currentColor', sw=1.8):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{path}</svg>'
IC = {
 'search': '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 'heart': '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
 'cart': '<path d="M3 4h2l2.4 11h11.2L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
 'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
 'truck': '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 'pin': '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 'wa': '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 7.6 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
 'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 'head': '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H4zM17 14h3v5h-3z"/>',
 'return': '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 9"/><path d="M4 4v5h5"/>',
 'lock': '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 'check': '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 'chev': '<path d="M9 6l6 6-6 6"/>',
 'down': '<path d="M6 9l6 6 6-6"/>',
 'car': '<path d="M3 15l2-6h14l2 6v3H3zM7 18v2M17 18v2"/><path d="M7 13h.01M17 13h.01"/>',
 'upload': '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 'star': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 'minus': '<path d="M5 12h14"/>', 'plus': '<path d="M12 5v14M5 12h14"/>',
 'trash': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 'filter': '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
 'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
}
def ic(n, s=20, c='currentColor', sw=1.8): return svg(IC[n], s, c, sw)

def topbar():
    return f'''<div style="background:#0A0A0A;color:#E5E7EB;font-size:13px">
<div class="wrap" style="display:flex;justify-content:space-between;align-items:center;height:38px">
<div style="display:flex;gap:22px;align-items:center"><span style="display:flex;gap:6px;align-items:center">{ic('pin',15,'#E1000B',2)}Nairobi, Kenya</span><span>Genuine 4x4 parts, Laptops &amp; phones, Imported from Dubai</span><span style="display:flex;gap:6px;align-items:center">{ic('truck',15,'#E1000B',2)}Delivery across Kenya</span></div>
<div style="display:flex;gap:22px;align-items:center"><span>Track order</span><span>Help centre</span><span style="display:flex;gap:6px;align-items:center">{ic('wa',15,'#25D366',2)}+254 7XX XXX XXX</span><span style="display:flex;gap:6px;align-items:center">{ic('globe',15,'#E5E7EB',2)}KE, KES {ic('down',13,'#E5E7EB',2)}</span></div>
</div></div>'''

def header(active='Home'):
    nav = ['Home','Brakes','Suspension','Engine parts','Filters','Electrical','Off-road gear','Laptops & Phones']
    links = ''.join(f'<span style="padding:14px 0;{"color:#E1000B;border-bottom:3px solid #E1000B" if n==active else ""}">{n.replace("&","&amp;")}</span>' for n in nav)
    return f'''{topbar()}
<div style="background:#fff">
<div class="wrap" style="display:flex;align-items:center;gap:28px;height:92px">
<img src="{LOGO}" style="height:66px" alt="4x4 Parts Connect">
<div style="flex:1;display:flex;border:2px solid #E1000B;border-radius:10px;overflow:hidden;height:50px">
<div style="background:#F3F4F6;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:14px;color:#374151;border-right:1px solid #E5E7EB">All categories <span class="dd">{ic('down',14)}</span></div>
<div style="flex:1;display:flex;align-items:center;padding:0 16px;font-size:14px;color:#6B7280">Search parts, vehicles, laptops or phones…</div>
<div style="background:#E1000B;color:#fff;display:flex;align-items:center;gap:8px;padding:0 24px;font-weight:700;font-size:15px">{ic('search',18,'#fff',2.2)}Search</div></div>
<div style="display:flex;gap:22px;align-items:center">
<div style="display:flex;gap:8px;align-items:center">{ic('user',26)}<div style="font-size:12px;line-height:1.3"><div class="muted">Account</div><div style="font-weight:700">Sign in</div></div></div>
<div style="display:flex;gap:8px;align-items:center">{ic('heart',26)}<div style="font-size:12px;line-height:1.3"><div class="muted">Wishlist</div><div style="font-weight:700">0</div></div></div>
<div style="display:flex;gap:8px;align-items:center;position:relative">{ic('cart',28)}<span style="position:absolute;left:16px;top:-6px;background:#E1000B;color:#fff;font-size:11px;font-weight:800;border-radius:10px;min-width:20px;height:20px;display:flex;align-items:center;justify-content:center">2</span><div style="font-size:12px;line-height:1.3"><div class="muted">Cart</div><div style="font-weight:700">KES 9,350</div></div></div>
</div></div></div>
<div style="background:#141414;color:#fff">
<div class="wrap" style="display:flex;align-items:center;gap:28px;font-size:14px;font-weight:600">
<span style="display:flex;gap:10px;align-items:center;background:#E1000B;padding:14px 20px">{ic('menu',18,'#fff',2)}Shop by vehicle</span>
{links}
<span style="padding:14px 0;display:flex;gap:6px;align-items:center">Deals <span class="badge b-red" style="font-size:10px;padding:2px 6px">HOT</span></span>
</div></div>'''

def footer():
    pay = paylogos(18, False) + '<span style="background:#262626;color:#fff;font-weight:800;font-size:12px;padding:6px 10px;border-radius:6px;display:inline-flex;align-items:center">Secured by Paystack</span>'
    col = lambda t, xs: f'<div style="display:flex;flex-direction:column;gap:10px"><span style="color:#fff;font-weight:700;font-size:15px">{t}</span>' + ''.join(f'<span>{x}</span>' for x in xs) + '</div>'
    return f'''<div style="background:#E1000B;color:#fff">
<div class="wrap" style="display:flex;justify-content:space-between;align-items:center;height:96px">
<div><div class="h" style="font-weight:800;font-size:24px">Can't find your part? We'll source it.</div><div style="font-size:14px;opacity:.9">Send your chassis number and we'll price it. Questions? WhatsApp us.</div></div>
<div style="display:flex;gap:12px"><span class="btn" style="background:#fff;color:#E1000B">Request a part</span><span class="btn btn-black">{ic('wa',18,'#fff',2)}WhatsApp us</span></div></div></div>
<div style="background:#0A0A0A;color:#9CA3AF;font-size:14px">
<div class="wrap" style="display:flex;justify-content:space-between;gap:48px;padding-top:52px;padding-bottom:40px">
<div style="max-width:330px"><img src="{LOGOW}" style="height:84px"><p style="line-height:1.6;margin:16px 0 18px">Genuine Japanese parts for 4x4s, SUVs and pickups - imported from Dubai and delivered across Kenya.</p><div style="display:flex;flex-wrap:wrap;gap:8px">{pay}</div></div>
{col('Shop', ['Toyota parts','Nissan parts','Mitsubishi parts','Isuzu parts','Off-road gear'])}
{col('Help', ['Request a part','Delivery &amp; shipping','Track order','Returns','FAQs'])}
{col('Company', ['About us','Blog &amp; guides','Contact'])}
<div style="width:300px"><span style="color:#fff;font-weight:700;font-size:15px">Deals &amp; new arrivals</span>
<div style="display:flex;margin-top:14px"><div style="flex:1;height:46px;background:#fff;border-radius:8px 0 0 8px;display:flex;align-items:center;padding:0 14px;color:#6B7280">Enter your email</div><span class="btn btn-red" style="height:46px;border-radius:0 8px 8px 0">Subscribe</span></div>
<p style="margin:16px 0 0">+254 7XX XXX XXX<br>hello@4x4partsconnect.co.ke</p></div>
</div>
<div class="wrap" style="border-top:1px solid #262626;padding-top:18px;padding-bottom:26px;display:flex;justify-content:space-between;font-size:13px"><span>© 2026 4x4 Parts Connect, Nairobi, Kenya</span><span>Terms, Privacy, Returns, Cookie settings</span></div></div>'''

PRODUCTS = [-
 ('p-brakepads','TOYOTA','Front Brake Pads - Land Cruiser Prado 150','2009–2023, 04465-60320','KES 6,500','KES 7,800','GENUINE','b-red'),
 ('p-oilfilter','TOYOTA','Oil Filter - Hilux / Prado / Fortuner','1KD, 2KD, 1GD engines','KES 1,450','','BEST SELLER','b-black'),
 ('p-shocks','NISSAN','Front Shock Absorbers (pair) - Navara D40','2005–2015','KES 24,500','','PAIR','b-black'),
 ('p-battery','HONDA','Battery 12V 70Ah - CR-V','2012–2022','KES 13,800','','IN STOCK','b-green'),
 ('p-sparkplugs','SUBARU','Iridium Spark Plugs (4 pcs) - Forester','2013–2023','KES 5,600','KES 6,400','GENUINE','b-red'),
 ('p-airfilter','MITSUBISHI','Air Filter - Pajero / Pajero Sport','2008–2021','KES 2,900','','NEW','b-green'),
 ('p-disc','TOYOTA','Front Brake Disc - Land Cruiser 200','2008–2021','KES 11,900','','LOW STOCK','b-amber'),
 ('p-headlight','TOYOTA','LED Headlight (Right) - Fortuner','2016–2020','KES 38,500','','GENUINE','b-red'),
]
def pcard(p, btn_red=False):
    k, mk, nm, ft, pr, old, bd, bc = p
    o = f'<span class="old">{old}</span>' if old else ''
    return f'''<div class="pc"><span class="badge {bc} bd">{bd}</span><span class="heart">{ic('heart',20,'#374151')}</span>
<div class="im" style="background-image:url({I[k]})"></div>
<span class="mk">{mk}</span><span class="nm">{nm}</span><span class="ft">{ft}</span>
<span class="st">In stock, ships in 24h</span>
<div style="display:flex;align-items:baseline"><span class="pr">{pr}</span>{o}</div>
<span class="btn {'btn-red' if btn_red else 'btn-black'}" style="height:40px">{ic('cart',16,'#fff',2)}Add to cart</span></div>'''


def device(kind, body='#2B2F36', scr1='#E1000B', scr2='#141414', w=180):
    if kind == 'laptop':
        return f'<svg width="{w}" viewBox="0 0 200 130"><rect x="30" y="8" width="140" height="92" rx="6" fill="{body}"/><rect x="36" y="14" width="128" height="80" rx="2" fill="{scr2}"/><path d="M36 94 L164 14 L164 94 Z" fill="{scr1}" opacity=".85"/><path d="M12 104 H188 L178 118 H22 Z" fill="#C9CDD3"/><rect x="86" y="104" width="28" height="4" rx="2" fill="#9CA3AF"/></svg>'
    return f'<svg width="{int(w*0.55)}" viewBox="0 0 90 170"><rect x="5" y="3" width="80" height="164" rx="14" fill="{body}"/><rect x="10" y="10" width="70" height="150" rx="9" fill="{scr2}"/><path d="M10 120 Q45 60 80 70 L80 151 Q80 160 71 160 L19 160 Q10 160 10 151 Z" fill="{scr1}" opacity=".9"/><rect x="34" y="14" width="22" height="6" rx="3" fill="{body}"/></svg>'

ELEC = [
 ('laptop','#2B2F36','#E1000B','#141414','LAPTOP','HP EliteBook 840 G8','14", Core i5 11th Gen, 16GB, 512GB SSD','KES 58,000','KES 64,000','EX-UK','b-black'),
 ('laptop','#C9CDD3','#2563EB','#0F172A','LAPTOP','Dell Latitude 5420','14", Core i7, 16GB, 512GB SSD','KES 66,500','','EX-UK','b-black'),
 ('phone','#1F2937','#E1000B','#0A0A0A','PHONE','Samsung Galaxy A55 5G','128GB, 8GB RAM, Dual SIM','KES 47,900','','NEW','b-green'),
 ('phone','#E5E7EB','#7C3AED','#111827','PHONE','iPhone 13','128GB, Unlocked, Battery 90%+','KES 62,000','KES 68,000','EX-UK','b-black'),
]
def ecard(e, btn_red=False):
    k,b,s1,s2,mk,nm,ft,pr,old,bd,bc = e
    o = f'<span class="old">{old}</span>' if old else ''
    return f'<div class="pc"><span class="badge {bc} bd">{bd}</span><span class="heart">{ic("heart",20,"#374151")}</span><div class="im" style="display:flex;align-items:center;justify-content:center;background:#F7F7F8;border-radius:8px">{device(k,b,s1,s2,150)}</div><span class="mk">{mk}</span><span class="nm">{nm}</span><span class="ft">{ft}</span><span class="st">In stock, 6-month warranty</span><div style="display:flex;align-items:baseline"><span class="pr">{pr}</span>{o}</div><span class="btn {"btn-red" if btn_red else "btn-black"}" style="height:40px">{ic("cart",16,"#fff",2)}Add to cart</span></div>'

def trust():
    items = [('shield','100% genuine parts','Japanese OEM &amp; trusted brands'),('truck','Fast delivery','Nairobi same-day, Countrywide 1–3 days'),('head','Expert support','We confirm fit by chassis number'),('lock','Secure payment','M-Pesa or card, secured by Paystack')]
    return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">' + ''.join(f'<div class="card" style="display:flex;gap:14px;align-items:center;padding:18px 20px"><span style="width:48px;height:48px;border-radius:10px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic(i,24,"#E1000B")}</span><div><div style="font-weight:700">{t}</div><div class="muted" style="font-size:13px;margin-top:2px">{s}</div></div></div>' for i,t,s in items) + '</div>'

def page(title, body, w=1440):
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head><body><div style="width:{w}px">{body}</div></body></html>'

# ---------------- HOME ----------------
def home():
    cats = [('cat-engine','Engine parts'),('cat-suspension','Suspension'),('cat-brakes','Brakes'),('cat-filters','Filters'),('cat-lights','Lights')]
    catc = ''.join(f'<div class="card" style="padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:10px"><div style="width:110px;height:110px;border-radius:50%;background:#F3F4F6 url({I[k]}) center/cover"></div><span style="font-weight:700;font-size:16px">{n}</span><span style="font-size:13px;color:#E1000B;font-weight:700">Shop now →</span></div>' for k,n in cats)
    vehicles = ['Land Cruiser Prado','Land Cruiser 70/200','Hilux','Fortuner','Navara','Pajero','Patrol','D-Max']
    veh = ''.join(f'<div class="card" style="padding:16px;display:flex;align-items:center;justify-content:space-between;font-weight:700">{v}{ic("chev",18,"#E1000B",2.2)}</div>' for v in vehicles)
    sel = lambda l,v: f'<div style="flex:1"><div class="lbl">{l}</div><div class="input" style="color:#141414">{v}<span class="dd">{ic('down',16)}</span></div></div>'
    body = f'''{header()}
<div class="wrap" style="padding-top:24px">
<div style="position:relative;height:470px;border-radius:18px;overflow:hidden;background:#0A0A0A;color:#fff"><div style="position:absolute;top:0;right:0;bottom:0;width:66%;background:url({I['hero-cars']}) 20% center/cover"></div>
<div style="position:absolute;inset:0;background:linear-gradient(90deg,#0A0A0A 34%,rgba(10,10,10,.7) 52%,rgba(10,10,10,0) 78%)"></div>
<div style="position:relative;padding:48px 52px;width:780px">
<div style="display:flex;align-items:center;gap:12px;font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">GENUINE PARTS FOR 4x4s, SUVs &amp; PICKUPS <span style="width:40px;height:2px;background:#FF3B3B"></span></div>
<div class="h" style="font-weight:800;font-size:60px;line-height:1.02;margin-top:14px">The right part.<br><span style="color:#E1000B">Any terrain.</span></div>
<div style="font-size:18px;color:#D1D5DB;margin-top:16px;line-height:1.5">Toyota, Nissan, Mitsubishi, Isuzu, Subaru - imported from Dubai, delivered across Kenya.</div>
<div style="background:#fff;color:#141414;border-radius:14px;padding:18px 20px;margin-top:24px">
<div style="display:flex;gap:10px;align-items:center;font-weight:800;font-size:14px;letter-spacing:.04em;margin-bottom:12px">{ic('car',20,'#E1000B',2)}FIND PARTS THAT FIT YOUR 4x4</div>
<div style="display:flex;gap:10px;align-items:flex-end">{sel('Make','Toyota')}{sel('Model','Prado 150')}{sel('Year','2016')}<div style="flex:1.2"><div class="lbl">Chassis no.</div><div class="input">e.g. GRJ150</div></div><span class="btn btn-red">{ic('search',16,'#fff',2.2)}Search</span></div></div>
<div style="display:flex;gap:24px;margin-top:18px;font-size:14px;color:#E5E7EB">{''.join(f'<span style="display:flex;gap:8px;align-items:center">{ic("check",18,"#FF3B3B",2.2)}{t}</span>' for t in ['100% genuine','Exact-fit check','Pay with M-Pesa or card'])}</div>
</div>
</div>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px;margin-top:18px">{catc}</div>
<div style="margin-top:44px;display:flex;justify-content:space-between;align-items:flex-end"><div><h2 class="sec-t">Shop by vehicle</h2><div class="muted" style="margin-top:4px">Parts for Kenya's most popular 4x4s</div></div><span style="color:#E1000B;font-weight:700">All vehicles →</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px">{veh}</div>
<div style="margin-top:44px;display:flex;justify-content:space-between;align-items:flex-end"><div><h2 class="sec-t">Featured products</h2><div class="muted" style="margin-top:4px">Genuine parts in stock - prices include VAT</div></div><span style="color:#E1000B;font-weight:700">View all products →</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:18px">{''.join(pcard(p, i%2==1) for i,p in enumerate(PRODUCTS))}</div>
<div style="margin-top:44px;display:flex;gap:16px">
<div style="width:300px;flex:none;border-radius:16px;background:#0A0A0A;color:#fff;padding:28px;display:flex;flex-direction:column;justify-content:space-between">
<div><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">ALSO IN STORE</div><div class="h" style="font-weight:800;font-size:32px;line-height:1.05;margin-top:10px">Laptops &amp; Phones</div><div style="color:#C9CDD3;font-size:14px;margin-top:10px;line-height:1.5">New and ex-UK laptops and smartphones, tested and with warranty.</div></div>
<div style="display:flex;justify-content:center;gap:4px;align-items:flex-end">{device('laptop','#2B2F36','#E1000B','#141414',150)}{device('phone','#374151','#E1000B','#0A0A0A',90)}</div>
<span class="btn btn-red">Shop laptops &amp; phones →</span></div>
<div style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">{''.join(ecard(e, i%2==1) for i,e in enumerate(ELEC))}</div></div>
<div style="margin-top:44px;display:flex;border-radius:18px;overflow:hidden;background:#141414;color:#fff;height:340px">
<div style="flex:1;background:url({I['warehouse']}) center/cover;position:relative"><div style="position:absolute;left:20px;bottom:20px;background:#E1000B;border-radius:10px;padding:12px 16px;font-weight:700">Imported from Dubai, Stocked in Nairobi</div></div>
<div style="flex:1;padding:40px 44px"><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">HOW IT WORKS</div><div class="h" style="font-weight:800;font-size:30px;margin:8px 0 24px">From Dubai to your garage in 4 steps</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px 28px">{''.join(f'<div style="display:flex;gap:14px"><span style="flex:none;width:38px;height:38px;border-radius:50%;background:#E1000B;font-weight:800;display:flex;align-items:center;justify-content:center">{n}</span><div><div style="font-weight:700">{t}</div><div style="font-size:13px;color:#C9CDD3;margin-top:4px;line-height:1.5">{s}</div></div></div>' for n,t,s in [(1,'Find your part','Search by vehicle or chassis number.'),(2,'We confirm the fit','Exact part, price and delivery time.'),(3,'Pay securely','M-Pesa or card, secured by Paystack.'),(4,'Delivered to you','Nairobi same-day, countrywide 1–3 days.')])}</div></div></div>
<div class="card" style="margin-top:28px;padding:22px 28px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;font-weight:800;letter-spacing:.12em;color:#E1000B">WE STOCK PARTS FOR</span>{''.join(f'<span class="h" style="font-weight:800;font-size:20px;letter-spacing:.06em;color:#374151">{b}</span>' for b in ['TOYOTA','NISSAN','MITSUBISHI','ISUZU','SUBARU','MAZDA','SUZUKI','LEXUS'])}</div>
<div style="margin-top:28px;margin-bottom:48px">{trust()}</div>
</div>
{footer()}'''
    return page('Home – Desktop', body)

# ---------------- SHOP ----------------
TICK = svg('<path d="M5 12l5 5 9-10"/>',14,'#fff',3)
def shop():
    chk = lambda t,n,c=False: f'<div style="display:flex;align-items:center;gap:10px;font-size:14px;height:30px"><span style="width:18px;height:18px;border-radius:4px;{"background:#E1000B" if c else "border:1.5px solid #9CA3AF"};display:flex;align-items:center;justify-content:center">{TICK if c else ""}</span>{t}<span style="margin-left:auto;color:#9CA3AF;font-size:13px">{n}</span></div>'
    grp = lambda t,b: f'<div style="padding:16px 18px;border-top:1px solid #E5E7EB"><div style="font-weight:700;margin-bottom:8px">{t}</div>{b}</div>'
    side = f'''<div class="card" style="width:280px;flex:none;align-self:flex-start">
<div style="padding:16px 18px;display:flex;justify-content:space-between;font-weight:800;font-size:16px"><span style="display:flex;gap:8px;align-items:center">{ic('filter',18)}Filters</span><span style="color:#E1000B;font-size:14px;font-weight:700">Clear all</span></div>
{grp('Make', chk('Toyota','(-)',True)+chk('Nissan','(-)')+chk('Mitsubishi','(-)')+chk('Isuzu','(-)')+chk('Subaru','(-)'))}
{grp('Vehicle', '<div class="lbl">Model</div><div class="input" style="color:#141414">Land Cruiser Prado</div><div class="lbl" style="margin-top:10px">Year</div><div class="input" style="color:#141414">2016</div>')}
{grp('Category', chk('Brakes','',True)+chk('Suspension &amp; steering','')+chk('Engine parts','')+chk('Filters','')+chk('Electrical','')+chk('Body &amp; lights',''))}
{grp('Price (KES)', '<div style="height:4px;background:#E1000B;border-radius:2px;margin:12px 6px"></div><div style="display:flex;gap:8px"><div class="input" style="flex:1">500</div><div class="input" style="flex:1">50,000</div></div>')}
{grp('Condition', chk('New – genuine','',True)+chk('New – aftermarket','')+chk('Used – tested',''))}
<div style="margin:6px 12px 14px;background:#141414;color:#fff;border-radius:12px;padding:18px"><div class="h" style="font-weight:800;font-size:18px">Not sure it fits?</div><div style="font-size:13px;color:#C9CDD3;margin:6px 0 12px;line-height:1.5">Send your chassis number - we'll confirm the exact part.</div><span class="btn btn-red" style="height:40px">Request a part</span></div></div>'''
    pills = ''.join(f'<span style="height:38px;padding:0 16px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('All makes','background:#141414;color:#fff'),('Toyota','background:#fff;border:1px solid #D1D5DB'),('Nissan','background:#fff;border:1px solid #D1D5DB'),('Mitsubishi','background:#fff;border:1px solid #D1D5DB'),('Isuzu','background:#fff;border:1px solid #D1D5DB'),('Subaru','background:#fff;border:1px solid #D1D5DB')])
    pg = ''.join(f'<span style="width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;{s}">{t}</span>' for t,s in [('1','background:#E1000B;color:#fff'),('2','background:#fff;border:1px solid #E5E7EB'),('3','background:#fff;border:1px solid #E5E7EB'),('…','background:#fff;border:1px solid #E5E7EB'),('12','background:#fff;border:1px solid #E5E7EB')])
    body = f'''{header('Brakes')}
<div class="wrap" style="padding-top:20px;padding-bottom:48px">
<div style="font-size:14px" class="muted">Home › Shop › <b style="color:#141414">Brakes</b></div>
<div style="display:flex;gap:24px;margin-top:16px">{side}
<div style="flex:1">
<div style="background:#141414 url({I['engine-bay']}) right center/60% auto no-repeat;border-radius:14px;color:#fff;padding:26px 30px;position:relative;overflow:hidden"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#141414 45%,rgba(20,20,20,0))"></div><div style="position:relative"><div class="h" style="font-weight:800;font-size:30px">Brakes for Land Cruiser Prado 150</div><div style="color:#C9CDD3;margin-top:6px">Showing parts that fit your 2016 Prado, <span style="color:#FF3B3B;font-weight:700">Change vehicle</span></div></div></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0"><div style="display:flex;gap:10px">{pills}</div><div style="display:flex;gap:10px;align-items:center;font-size:14px"><span class="muted">Sort by</span><div class="input" style="width:170px;color:#141414">Featured <span class="dd">{ic('down',16)}</span></div></div></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">{''.join(pcard(p, i%2==1) for i,p in enumerate(PRODUCTS))}</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:28px"><span class="muted" style="font-size:14px">Showing 1–8 of [number] products</span><div style="display:flex;gap:8px">{pg}</div></div>
</div></div>
<div style="margin-top:36px">{trust()}</div></div>
{footer()}'''
    return page('Shop – Desktop', body)

# ---------------- PRODUCT ----------------
def product():
    thumbs = ''.join(f'<div style="width:96px;height:96px;border-radius:10px;border:{"2px solid #E1000B" if i==0 else "1px solid #E5E7EB"};background:#fff url({I[k]}) center/contain no-repeat"></div>' for i,k in enumerate(['p-brakepads','p-disc','p-brakepads','cat-brakes']))
    fit = ''.join(f'<div style="display:flex;gap:10px;align-items:center;font-size:14px;padding:8px 0;border-bottom:1px solid #F3F4F6">{ic("check",18,"#15803D",2)}{t}</div>' for t in ['Toyota Land Cruiser Prado 150 (2009–2023)','Toyota FJ Cruiser (2010–2018)','Toyota 4Runner (2010–2023)','Lexus GX460 (2010–2023)'])
    deliv = ''.join(f'<div style="flex:1;text-align:center"><div style="font-weight:700;font-size:14px">{a}</div><div class="muted" style="font-size:13px;margin:4px 0">{b}</div><div style="font-weight:800">{c}</div></div>' for a,b,c in [('Nairobi','Same day','KES 350'),('Countrywide','1–3 days','KES 650'),('Pickup','Industrial Area','FREE')])
    body = f'''{header('Brakes')}
<div class="wrap" style="padding-top:20px;padding-bottom:48px">
<div style="font-size:14px" class="muted">Home › Brakes › Brake pads › <b style="color:#141414">Land Cruiser Prado 150</b></div>
<div style="display:flex;gap:28px;margin-top:16px">
<div style="width:560px;flex:none">
<div class="card" style="height:520px;background:#fff url({I['p-brakepads']}) center/80% auto no-repeat;position:relative"><span class="badge b-red" style="position:absolute;top:18px;left:18px;font-size:12px;padding:6px 10px">GENUINE JAPANESE</span><span style="position:absolute;top:16px;right:16px;width:42px;height:42px;border-radius:50%;background:#fff;border:1px solid #E5E7EB;display:flex;align-items:center;justify-content:center">{ic('heart',20)}</span></div>
<div style="display:flex;gap:12px;margin-top:14px">{thumbs}</div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;justify-content:space-between;font-size:13px" class="muted"><span>Brand: <b style="color:#E1000B">TOYOTA</b>, Part no. 04465-60320</span><span>SKU: 4PC-TOY-PRD-BP-01</span></div>
<div class="h" style="font-weight:800;font-size:34px;line-height:1.15">Front Brake Pads - Toyota Land Cruiser Prado 150</div>
<div style="display:flex;gap:12px;align-items:center"><span class="badge b-green" style="font-size:12px;padding:5px 10px">IN STOCK, NAIROBI</span><span class="muted" style="font-size:14px">Ships within 24 hours</span></div>
<div class="card" style="padding:18px 20px;display:flex;justify-content:space-between;align-items:center;background:#FAFAFA"><div><div style="display:flex;gap:10px;align-items:center"><span class="muted" style="text-decoration:line-through">KES 7,800</span><span class="badge b-red">17% OFF</span></div><div style="display:flex;align-items:baseline;gap:8px"><span class="h" style="font-weight:800;font-size:40px">KES 6,500</span><span class="muted">/ set of 4, VAT incl.</span></div></div><div style="text-align:right"><div style="display:flex;gap:6px;justify-content:flex-end">{paylogos(18)}</div><div class="muted" style="font-size:12px;margin-top:6px">M-Pesa or card, through Paystack</div></div></div>
<div class="card" style="padding:16px 20px"><div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px"><span style="display:flex;gap:8px;align-items:center">{ic('car',20,'#141414')}Fits these vehicles</span><span style="color:#E1000B;font-size:14px">Check my vehicle</span></div>{fit}<div style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:10px" class="muted">{ic('wa',16,'#1FAF55',2)}Not sure? Send your chassis number on WhatsApp and we'll confirm.</div></div>
<div style="display:flex;gap:12px;align-items:center"><div style="display:flex;align-items:center;border:1px solid #D1D5DB;border-radius:8px;height:50px"><span style="width:44px;display:flex;justify-content:center">{ic('minus',18)}</span><span style="width:40px;text-align:center;font-weight:700">1</span><span style="width:44px;display:flex;justify-content:center">{ic('plus',18)}</span></div><span class="btn btn-red" style="flex:1;height:50px;font-size:16px">{ic('cart',18,'#fff',2)}ADD TO CART</span><span class="btn btn-black" style="flex:1;height:50px;font-size:16px">{ic('bolt',18,'#fff',2)}BUY NOW</span></div>
<div style="display:flex;gap:10px;align-items:center;font-size:14px" class="muted">{ic('wa',18,'#1FAF55',2)}Questions about fit? <b style="color:#141414">Ask us on WhatsApp</b> - orders are placed here on the website.</div>
<div class="card" style="padding:16px 20px;display:flex;background:#FDF2F2;border-color:#FBD5D5">{deliv}</div>
<div style="display:flex;gap:20px;font-size:13px" class="muted">{''.join(f'<span style="display:flex;gap:6px;align-items:center">{ic(i,16,"#E1000B",2)}{t}</span>' for i,t in [('shield','Genuine verified'),('return','Easy returns'),('check','Fit checked by chassis no.'),('head','Expert advice')])}</div>
</div></div>
<div class="card" style="margin-top:28px"><div style="display:flex;gap:32px;padding:0 24px;border-bottom:1px solid #E5E7EB;font-weight:700">{''.join(f'<span style="padding:16px 0;{"color:#E1000B;border-bottom:3px solid #E1000B" if i==0 else "color:#6B7280"}">{t}</span>' for i,t in enumerate(['Description','Specifications','Compatibility','Reviews','Delivery &amp; returns']))}</div>
<div style="padding:24px;display:flex;gap:40px"><p style="flex:1;margin:0;line-height:1.7;color:#374151">Genuine Toyota front brake pads for the Land Cruiser Prado 150. Built for heavy 4x4 use - rough roads, towing and long-distance safaris. Low dust, quiet braking and long life. Sold as a set of 4 for the front axle.</p>
<div style="flex:1;font-size:14px">{''.join(f'<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F3F4F6"><span class="muted">{a}</span><b>{b}</b></div>' for a,b in [('Position','Front axle'),('Material','Ceramic / semi-metallic'),('Quantity','Set of 4'),('OEM number','04465-60320'),('Origin','Japan, via Dubai')])}</div></div></div>
<div style="margin-top:36px;display:flex;justify-content:space-between;align-items:flex-end"><h2 class="sec-t">Often bought together</h2><span style="color:#E1000B;font-weight:700">View all →</span></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px">{''.join(pcard(p, i%2==0) for i,p in enumerate([PRODUCTS[6],PRODUCTS[1],PRODUCTS[5],PRODUCTS[2]]))}</div>
</div>
{footer()}'''
    return page('Product – Desktop', body)

# ---------------- CART / CHECKOUT ----------------
def cart():
    steps = ''.join(f'<div style="display:flex;align-items:center;gap:10px"><span style="width:36px;height:36px;border-radius:50%;{s};display:flex;align-items:center;justify-content:center;font-weight:800">{n}</span><span style="font-weight:700;{"" if i<2 else "color:#9CA3AF"}">{t}</span></div>' + ('<span style="width:70px;height:2px;background:#D1D5DB"></span>' if i<3 else '') for i,(n,t,s) in enumerate([('1','Cart','background:#E1000B;color:#fff'),('2','Delivery','background:#141414;color:#fff'),('3','Payment','background:#E5E7EB;color:#6B7280'),('4','Confirm','background:#E5E7EB;color:#6B7280')]))
    rows = [(PRODUCTS[0],1,'KES 6,500'),(PRODUCTS[1],2,'KES 2,900')]
    rr = ''.join(f'''<div style="display:flex;align-items:center;gap:16px;padding:16px 20px;border-top:1px solid #F3F4F6"><div style="width:80px;height:80px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I[p[0]]}) center/contain no-repeat"></div><div style="flex:1"><div style="font-weight:700">{p[2]}</div><div class="muted" style="font-size:13px;margin:4px 0">{p[3]}</div><span class="badge b-green">IN STOCK</span></div><div style="width:110px;font-weight:700">{p[4]}</div><div style="display:flex;align-items:center;border:1px solid #D1D5DB;border-radius:8px;height:38px"><span style="width:34px;display:flex;justify-content:center">{ic('minus',16)}</span><span style="width:30px;text-align:center;font-weight:700">{q}</span><span style="width:34px;display:flex;justify-content:center">{ic('plus',16,'#E1000B')}</span></div><div style="width:110px;text-align:right;font-weight:800">{t}</div><span>{ic('trash',18,'#6B7280')}</span></div>''' for p,q,t in rows)
    opt = lambda i,t,s,p,on: f'<div style="flex:1;border:{"2px solid #E1000B;background:#FFF5F5" if on else "1px solid #E5E7EB;background:#fff"};border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:6px;position:relative"><span style="position:absolute;top:14px;left:14px;width:18px;height:18px;border-radius:50%;border:{"6px solid #E1000B" if on else "2px solid #9CA3AF"}"></span><div style="align-self:center">{ic(i,30,"#141414",1.6)}</div><div style="text-align:center;font-weight:800">{t}</div><div class="muted" style="text-align:center;font-size:13px">{s}</div><div style="text-align:center;font-weight:800;color:#E1000B">{p}</div></div>'
    pays = ''.join(f'<div style="flex:1;border:{"2px solid #16A34A;background:#F0FDF4" if on else "1px solid #E5E7EB;background:#fff"};border-radius:12px;padding:16px;text-align:center"><div style="display:flex;gap:6px;justify-content:center">{paylogos(22, False, t)}</div><div class="muted" style="font-size:12px;margin-top:6px">{s}</div></div>' for t,s,on in [(('mpesa',),'Prompt sent to your phone',True),(('visa','mastercard'),'Visa or Mastercard',False)])
    line = lambda a,b,bold=False: f'<div style="display:flex;justify-content:space-between;padding:8px 0;{"font-weight:800;font-size:20px" if bold else "font-size:14px"}"><span class="{"" if bold else "muted"}">{a}</span><span>{b}</span></div>'
    body = f'''{header('')}
<div class="wrap" style="padding-top:24px;padding-bottom:48px">
<div style="display:flex;justify-content:center;align-items:center;gap:14px">{steps}</div>
<div style="display:flex;gap:24px;margin-top:28px">
<div style="flex:1;display:flex;flex-direction:column;gap:20px">
<div class="card"><div style="display:flex;justify-content:space-between;padding:18px 20px"><span class="h" style="font-weight:800;font-size:22px">Your cart (3 items)</span><span style="color:#E1000B;font-weight:700;font-size:14px">← Continue shopping</span></div>{rr}
<div style="display:flex;gap:10px;padding:16px 20px;border-top:1px solid #F3F4F6"><div class="input" style="width:300px">Coupon code</div><span class="btn btn-black">Apply</span></div></div>
<div class="card" style="padding:20px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:14px">Delivery</div><div style="display:flex;gap:12px">{opt('truck','Nairobi','Same / next day','KES 350',True)}{opt('truck','Countrywide','1–3 days, G4S / Wells Fargo','KES 650',False)}{opt('pin','Pickup','Industrial Area, Nairobi','FREE',False)}</div></div>
<div class="card" style="padding:20px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:14px">Payment method</div><div style="display:flex;gap:12px">{pays}</div><div class="muted" style="font-size:13px;margin-top:12px">Payments are processed securely by Paystack. You'll receive an M-Pesa prompt on +254 7XX XXX XXX to enter your PIN.</div></div>
</div>
<div style="width:380px;flex:none;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:22px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:10px">Order summary</div>{line('Subtotal (3 items)','KES 9,400')}{line('Delivery – Nairobi','KES 350')}{line('VAT (16%)','Included')}<div style="border-top:1px dashed #D1D5DB;margin:10px 0"></div>{line('Total','KES 9,750',True)}
<span class="btn btn-red" style="width:100%;height:52px;font-size:16px;margin-top:14px">{ic('lock',18,'#fff',2)}Pay KES 9,750 with M-Pesa</span>
<div style="display:flex;justify-content:space-around;margin-top:16px;font-size:12px;text-align:center" class="muted">{''.join(f'<div>{ic(i,22,"#141414")}<div style="margin-top:4px">{t}</div></div>' for i,t in [('lock','Secure'),('truck','Fast delivery'),('return','Easy returns'),('head','Support')])}</div></div>
<div class="card" style="padding:20px"><div style="font-weight:800">Need help?</div><div class="muted" style="font-size:13px;margin:6px 0 12px">Talk to a parts expert to confirm fitment.</div><span class="btn btn-wa" style="width:100%">{ic('wa',18,'#fff',2)}Chat on WhatsApp</span></div>
</div></div></div>
{footer()}'''
    return page('Cart & checkout – Desktop', body)

# ---------------- REQUEST A PART ----------------
def request():
    f = lambda l,v,w='1': f'<div style="flex:{w}"><div class="lbl">{l}</div><div class="input">{v}</div></div>'
    body = f'''{header('')}
<div class="wrap" style="padding-top:28px;padding-bottom:56px;display:flex;gap:28px">
<div class="card" style="flex:1;padding:36px 40px">
<div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#E1000B">REQUEST A PART</div>
<div class="h" style="font-weight:800;font-size:38px;margin:8px 0 6px">Can't find it? We'll source it.</div>
<div class="muted" style="font-size:16px">Tell us your vehicle and the part. We'll reply with price, photos and delivery time.</div>
<div class="h" style="font-weight:700;font-size:18px;margin:28px 0 12px">1, Your vehicle</div>
<div style="display:flex;gap:14px">{f('Make *','Toyota')}{f('Model *','e.g. Land Cruiser Prado')}{f('Year *','e.g. 2016')}</div>
<div style="display:flex;gap:14px;margin-top:14px">{f('Chassis / VIN number','e.g. GRJ150-0012345')}{f('Engine','e.g. 1KD-FTV')}</div>
<div class="h" style="font-weight:700;font-size:18px;margin:28px 0 12px">2, The part</div>
<div style="display:flex;gap:14px">{f('Part name *','e.g. Front shock absorbers','2')}{f('Part number (if known)','Optional')}</div>
<div class="lbl" style="margin-top:14px">Notes</div><div class="input" style="height:90px;align-items:flex-start;padding-top:12px">Quantity, side (left/right), anything else…</div>
<div style="margin-top:14px;height:96px;border:2px dashed #D1D5DB;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:10px;color:#6B7280">{ic('upload',22)}Upload photos of the old part or logbook</div>
<div class="h" style="font-weight:700;font-size:18px;margin:28px 0 12px">3, Contact &amp; delivery</div>
<div style="display:flex;gap:14px">{f('Full name *','')}{f('WhatsApp number *','+254 …')}{f('Town *','e.g. Nakuru')}</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:28px;padding-top:22px;border-top:1px solid #E5E7EB"><span class="muted" style="font-size:14px">We usually reply within [X] hours.</span><span class="btn btn-red" style="height:52px;padding:0 34px;font-size:16px">Send request</span></div>
</div>
<div style="width:360px;flex:none;display:flex;flex-direction:column;gap:16px">
<div style="background:#141414;color:#fff;border-radius:14px;padding:26px"><div class="h" style="font-weight:800;font-size:22px">Have a question first?</div><div style="color:#C9CDD3;font-size:14px;margin:8px 0 18px;line-height:1.5">Ask us on WhatsApp. To get a price, send this form and we reply with a quote or a product link.</div><span class="btn btn-wa" style="width:100%;height:50px">{ic('wa',18,'#fff',2)}Chat on WhatsApp</span></div>
<div class="card" style="padding:24px"><div style="font-weight:800;font-size:17px;margin-bottom:14px">What happens next</div>{''.join(f'<div style="display:flex;gap:12px;margin-bottom:14px"><span style="flex:none;width:30px;height:30px;border-radius:50%;background:#FDE8E8;color:#E1000B;font-weight:800;display:flex;align-items:center;justify-content:center">{n}</span><span style="font-size:14px;line-height:1.5;color:#374151">{t}</span></div>' for n,t in [(1,'We check your chassis number and find the exact part.'),(2,'You get the price, photos and delivery time.'),(3,'Pay on our website with M-Pesa or card, and we deliver to your town.')])}</div>
<div class="card" style="height:200px;background:url({I['warehouse']}) center/cover"></div>
</div></div>
{footer()}'''
    return page('Request a part – Desktop', body)

# ---------------- MOBILE HOME ----------------
def mobile():
    prods = ''.join(f'''<div class="pc" style="padding:10px"><span class="badge {p[7]} bd" style="top:10px;left:10px">{p[6]}</span><div class="im" style="height:110px;background-image:url({I[p[0]]})"></div><span class="mk">{p[1]}</span><span class="nm" style="font-size:13px">{p[2]}</span><span class="pr" style="font-size:17px">{p[4]}</span><span class="btn {'btn-red' if i%2 else 'btn-black'}" style="height:36px;font-size:13px">Add to cart</span></div>''' for i,p in enumerate(PRODUCTS[:4]))
    cats = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:70px;flex:none"><div style="width:64px;height:64px;border-radius:50%;background:#fff url({I[k]}) center/cover;border:1px solid #E5E7EB"></div><span style="font-size:12px;font-weight:600;text-align:center">{n}</span></div>' for k,n in [('cat-engine','Engine'),('cat-suspension','Suspension'),('cat-brakes','Brakes'),('cat-filters','Filters'),('cat-lights','Lights')])
    body = f'''<div style="background:#0A0A0A;color:#E5E7EB;font-size:11px;height:30px;display:flex;align-items:center;justify-content:center;gap:6px">{ic('truck',13,'#E1000B',2)}Delivery across Kenya, Pay with M-Pesa or card</div>
<div style="background:#fff;padding:10px 16px;display:flex;align-items:center;justify-content:space-between">{ic('menu',24)}<img src="{LOGO}" style="height:44px"><div style="display:flex;gap:14px;position:relative">{ic('user',22)}{ic('cart',24)}<span style="position:absolute;right:-6px;top:-6px;background:#E1000B;color:#fff;font-size:10px;font-weight:800;border-radius:9px;width:18px;height:18px;display:flex;align-items:center;justify-content:center">2</span></div></div>
<div style="background:#fff;padding:0 16px 12px"><div style="display:flex;border:2px solid #E1000B;border-radius:10px;overflow:hidden;height:44px"><div style="flex:1;display:flex;align-items:center;padding:0 12px;font-size:13px;color:#6B7280">Search parts or vehicle…</div><div style="background:#E1000B;width:48px;display:flex;align-items:center;justify-content:center">{ic('search',18,'#fff',2.2)}</div></div></div>
<div style="margin:14px 16px 0;border-radius:16px;overflow:hidden;background:#0A0A0A;color:#fff;position:relative">
<div style="height:150px;background:url({I['hero-cars']}) center/cover"></div>
<div style="padding:16px 18px 18px"><div class="h" style="font-weight:800;font-size:28px;line-height:1.05">The right part.<br><span style="color:#E1000B">Any terrain.</span></div><div style="font-size:13px;color:#C9CDD3;margin:8px 0 14px">Genuine Japanese 4x4 parts, delivered across Kenya.</div>
<div style="background:#fff;border-radius:12px;padding:12px;color:#141414"><div style="font-weight:800;font-size:12px;letter-spacing:.04em;margin-bottom:8px">FIND PARTS FOR YOUR 4x4</div><div style="display:flex;gap:8px"><div class="input" style="flex:1;height:40px;color:#141414;font-size:13px">Toyota</div><div class="input" style="flex:1;height:40px;color:#141414;font-size:13px">Prado 150</div></div><span class="btn btn-red" style="width:100%;margin-top:8px;height:42px">Search my car</span></div></div></div>
<div style="display:flex;gap:10px;padding:18px 16px 0;overflow:hidden">{cats}</div>
<div style="padding:22px 16px 0;display:flex;justify-content:space-between;align-items:baseline"><span class="h" style="font-weight:800;font-size:20px">Featured products</span><span style="color:#E1000B;font-weight:700;font-size:13px">View all</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 16px 0">{prods}</div>
<div style="margin:20px 16px 0;background:#E1000B;color:#fff;border-radius:14px;padding:18px"><div class="h" style="font-weight:800;font-size:19px">Can't find your part?</div><div style="font-size:13px;margin:4px 0 12px">Send your chassis number and we'll price it. Questions? WhatsApp us.</div><div style="display:flex;flex-direction:column;gap:8px"><span class="btn" style="background:#fff;color:#E1000B;width:100%">Request a part</span><span class="btn btn-black" style="width:100%">{ic('wa',18,'#fff',2)}WhatsApp us</span></div></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:16px 16px 20px">{''.join(f'<div class="card" style="padding:12px;display:flex;gap:8px;align-items:center;font-size:12px;font-weight:700">{ic(i,20,"#E1000B")}{t}</div>' for i,t in [('shield','100% genuine'),('truck','Fast delivery'),('lock','Secure payment'),('head','Expert support')])}</div>
<div style="background:#0A0A0A;color:#9CA3AF;padding:22px 16px;font-size:12px;text-align:center"><img src="{LOGOW}" style="height:56px"><div style="margin-top:12px;display:flex;justify-content:center;gap:6px;flex-wrap:wrap">{paylogos(14, False)}</div><div style="margin-top:12px">Terms, Privacy, Returns, Cookie settings</div><div style="margin-top:6px">© 2026 4x4 Parts Connect, Nairobi, Kenya</div></div>
<div style="background:#fff;border-top:1px solid #E5E7EB;display:flex;justify-content:space-around;padding:8px 0 10px;font-size:11px;font-weight:600">{''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:3px;color:{c}">{ic(i,22,c)}{t}</div>' for i,t,c in [('menu','Home','#E1000B'),('car','My garage','#374151'),('search','Search','#374151'),('cart','Cart','#374151'),('user','Account','#374151')])}</div>'''
    return page('Home – Mobile', body, 390)

# ---------------- STYLE GUIDE ----------------
def guide():
    colors = [('Brand / Red','#E1000B','Primary buttons, prices on sale, highlights'),('Red / Dark','#B00009','Hover & pressed red'),('Red / Tint','#FDE8E8','Icon tiles, soft highlights'),('Black / 900','#0A0A0A','Top bar, footer'),('Black / 800','#141414','Nav bar, secondary buttons, text'),('Grey / 700','#374151','Body text'),('Grey / 500','#6B7280','Secondary text'),('Grey / 300','#D1D5DB','Borders, inputs'),('Grey / 100','#F3F4F6','Page background'),('White','#FFFFFF','Cards, header'),('Success','#15803D','In stock'),('WhatsApp / M-Pesa','#1FAF55','WhatsApp buttons'),('Warning','#B45309','Low stock')]
    sw = ''.join(f'<div style="width:190px"><div style="height:90px;border-radius:12px;background:{h};border:1px solid #E5E7EB"></div><div style="font-weight:700;margin-top:8px;font-size:14px">{n}</div><div style="font-size:13px;font-family:monospace" class="muted">{h}</div><div style="font-size:12px;margin-top:2px" class="muted">{u}</div></div>' for n,h,u in colors)
    types = [('Display','Saira ExtraBold, 60 / 62','The right part.','font-family:Saira,Inter,sans-serif;font-weight:800;font-size:60px;line-height:62px'),('H1','Saira ExtraBold, 40 / 46','Front Brake Pads','font-family:Saira,Inter,sans-serif;font-weight:800;font-size:40px;line-height:46px'),('H2','Saira ExtraBold, 28 / 34','Featured products','font-family:Saira,Inter,sans-serif;font-weight:800;font-size:28px;line-height:34px'),('H3','Saira Bold, 20 / 26','Order summary','font-family:Saira,Inter,sans-serif;font-weight:700;font-size:20px;line-height:26px'),('Price','Saira ExtraBold, 20','KES 6,500','font-family:Saira,Inter,sans-serif;font-weight:800;font-size:20px'),('Body L','Inter Regular, 18 / 28','Imported from Dubai, delivered across Kenya.','font-size:18px;line-height:28px'),('Body','Inter Regular, 16 / 24','Genuine Japanese parts for 4x4s.','font-size:16px;line-height:24px'),('Body S','Inter Medium, 14 / 20','Ships within 24 hours','font-size:14px;line-height:20px;font-weight:500'),('Label','Inter SemiBold, 12 / 16','CHASSIS NO.','font-size:12px;line-height:16px;font-weight:600;letter-spacing:.04em'),('Overline','Inter ExtraBold, 13, +14%','HOW IT WORKS','font-size:13px;font-weight:800;letter-spacing:.14em;color:#E1000B')]
    ty = ''.join(f'<div style="display:flex;align-items:baseline;gap:24px;padding:14px 0;border-bottom:1px solid #F3F4F6"><div style="width:220px;flex:none"><div style="font-weight:700">{n}</div><div class="muted" style="font-size:12px">{s}</div></div><div style="{st}">{t}</div></div>' for n,s,t,st in types)
    sp = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:{v}px;height:{v}px;background:#E1000B;border-radius:2px"></div><span style="font-size:12px" class="muted">{v}</span></div>' for v in [4,8,12,16,20,24,32,48,64])
    rd = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:80px;height:60px;background:#141414;border-radius:{v}"></div><span style="font-size:12px" class="muted">{n}, {v}</span></div>' for n,v in [('xs','4px'),('sm','8px'),('md','12px'),('lg','18px'),('pill','999px')])
    btns = ''.join(f'<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start"><span class="btn {c}">{t}</span><span class="muted" style="font-size:12px">{d}</span></div>' for c,t,d in [('btn-red',f'{ic("cart",16,"#fff",2)}Add to cart','Primary'),('btn-black','Buy now','Secondary'),('btn-out','View details','Outline'),('btn-wa',f'{ic("wa",16,"#fff",2)}WhatsApp us','WhatsApp'),('btn-ghost','View all →','Text link')])
    badges = ''.join(f'<span class="badge {c}">{t}</span>' for c,t in [('b-red','GENUINE'),('b-black','BEST SELLER'),('b-green','IN STOCK'),('b-amber','LOW STOCK'),('b-red','-17%'),('b-black','PAIR')])
    icons = ''.join(f'<div style="width:72px;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:48px;height:48px;border-radius:10px;background:#F3F4F6;display:flex;align-items:center;justify-content:center">{ic(k,24)}</div><span style="font-size:11px" class="muted">{k}</span></div>' for k in IC)
    sec = lambda t, b: f'<div class="card" style="padding:32px;margin-top:24px"><div class="h" style="font-weight:800;font-size:24px;margin-bottom:20px">{t}</div>{b}</div>'
    body = f'''<div style="background:#0A0A0A;color:#fff;padding:48px 56px;display:flex;justify-content:space-between;align-items:center">
<div><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">DESIGN SYSTEM, v1</div><div class="h" style="font-weight:800;font-size:56px;margin-top:8px">4x4 Parts Connect</div><div style="color:#C9CDD3;font-size:18px;margin-top:6px">Style guide &amp; UI constants - The right part. Any terrain.</div></div>
<img src="{LOGOW}" style="height:150px"></div>
<div style="padding:8px 56px 56px">
{sec('Logo', f'<div style="display:flex;gap:20px"><div style="flex:1;height:220px;border:1px solid #E5E7EB;border-radius:14px;display:flex;align-items:center;justify-content:center"><img src="{LOGO}" style="height:170px"></div><div style="flex:1;height:220px;background:#0A0A0A;border-radius:14px;display:flex;align-items:center;justify-content:center"><img src="{LOGOW}" style="height:170px"></div><div style="width:260px;font-size:14px;line-height:1.6" class="muted">Use the full-colour logo on white and the white version on black. Keep clear space equal to the height of the “X” around it. Minimum height on screen: 40px.</div></div>')}
{sec('Colours', f'<div style="display:flex;flex-wrap:wrap;gap:20px">{sw}</div>')}
{sec('Typography', f'<div class="muted" style="font-size:14px;margin-bottom:8px">Headings &amp; prices: <b style="color:#141414">Saira</b> (matches the logo). Body &amp; UI: <b style="color:#141414">Inter</b>.</div>{ty}')}
<div style="display:flex;gap:24px">
<div style="flex:1">{sec('Spacing (px)', f'<div style="display:flex;gap:18px;align-items:flex-end">{sp}</div>')}</div>
<div style="flex:1">{sec('Corner radius', f'<div style="display:flex;gap:18px">{rd}</div>')}</div></div>
{sec('Buttons', f'<div style="display:flex;gap:28px">{btns}</div>')}
<div style="display:flex;gap:24px">
<div style="flex:1">{sec('Badges', f'<div style="display:flex;flex-wrap:wrap;gap:10px">{badges}</div>')}</div>
<div style="flex:1">{sec('Inputs', '<div style="display:flex;gap:14px"><div style="flex:1"><div class="lbl">Chassis no.</div><div class="input">e.g. GRJ150</div></div><div style="flex:1"><div class="lbl">Make</div><div class="input" style="color:#141414;border:2px solid #E1000B">Toyota</div></div></div>')}</div></div>
{sec('Cards', f'<div style="display:flex;gap:20px;align-items:flex-start"><div style="width:280px">{pcard(PRODUCTS[0])}</div><div style="width:280px">{pcard(PRODUCTS[1], True)}</div><div style="width:260px"><div class="card" style="display:flex;gap:14px;align-items:center;padding:18px 20px"><span style="width:48px;height:48px;border-radius:10px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic("shield",24,"#E1000B")}</span><div><div style="font-weight:700">100% genuine parts</div><div class="muted" style="font-size:13px;margin-top:2px">Trust feature card</div></div></div></div></div>')}
{sec('Icons (24px, 1.8 stroke)', f'<div style="display:flex;flex-wrap:wrap;gap:10px">{icons}</div>')}
{sec('Layout grid', '<div class="muted" style="font-size:14px;line-height:1.7">Desktop: 1440 frame, 1280 max content, 32px side margin, 12 columns, 24px gutter.<br>Mobile: 390 frame, 16px side margin, 4 columns, 10px gutter.<br>Product grids: 4 columns desktop, 2 columns mobile.</div>')}
</div>'''
    return page('Style guide', body)

out = {'0-style-guide': guide(), '1-home-desktop': home(), '2-shop-desktop': shop(), '3-product-desktop': product(), '4-cart-checkout-desktop': cart(), '5-request-part-desktop': request(), '6-home-mobile': mobile()}
os.makedirs(D + 'html', exist_ok=True)
for k, v in out.items():
    open(D + 'html/' + k + '.html', 'w').write(v)
    print(k, len(v) // 1024, 'KB')
