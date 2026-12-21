import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build.py')).read().split("out = {")[0])

GOOGLE_G = '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
IC.update({
 'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 'box': '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 'tag': '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
 'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20c-.6-2.6-2-4.4-4-5.3"/>',
 'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
 'card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
 'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>',
 'key': '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
 'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'dots': '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 'logout': '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',
 'laptop': '<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 19h20"/>',
 'print': '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
 'send': '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
 'image': '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
 'refresh': '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 'download': '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
 'edit': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
 'plane': '<path d="M2 13l8-2 4-8 2 1-2 8 6 1v2l-6 1 2 8-2 1-4-8-8-2z"/>',
 'ship': '<path d="M3 17l2 4h14l2-4z"/><path d="M6 17V9h12v8M12 3v6"/>',
 'calendar': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 'cookie': '<path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-4 4 4 0 0 1-4-5z"/><circle cx="9" cy="13" r="1"/><circle cx="14" cy="16" r="1"/><circle cx="8" cy="8.5" r=".8"/>',
 'bold': '<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>',
 'italic': '<path d="M10 4h8M6 20h8M14 4l-4 16"/>',
 'list': '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
 'link': '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
 'quote': '<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>',
 'table': '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M3 15h18M9 4v16"/>',
 'video': '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
 'drag': '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
})

def pill(t, kind):
    c = {'green': ('#DCFCE7', '#15803D'), 'amber': ('#FEF3C7', '#92400E'), 'red': ('#FDE8E8', '#B00009'), 'blue': ('#DBEAFE', '#1D4ED8'), 'gray': ('#F3F4F6', '#374151'), 'black': ('#141414', '#FFFFFF')}[kind]
    return f'<span style="display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:4px;background:{c[0]};color:{c[1]};font-size:12px;font-weight:700;white-space:nowrap">{t}</span>'

def toggle(on):
    return f'<span style="width:40px;height:22px;border-radius:11px;background:{"#E1000B" if on else "#D1D5DB"};position:relative;display:inline-block;flex:none"><span style="position:absolute;top:3px;{"right:3px" if on else "left:3px"};width:16px;height:16px;border-radius:50%;background:#fff"></span></span>'

# ---------------- ELECTRONICS SHOP ----------------
ELEC_ALL = ELEC + [
 ('laptop','#111827','#F59E0B','#0F172A','LAPTOP','Lenovo ThinkPad T14','14", Ryzen 5 Pro, 16GB, 256GB SSD','KES 52,500','','EX-UK','b-black'),
 ('phone','#0F172A','#22C55E','#0A0A0A','PHONE','Tecno Camon 30','256GB, 8GB RAM, 5000mAh','KES 27,500','','NEW','b-green'),
 ('laptop','#D1D5DB','#E1000B','#141414','LAPTOP','MacBook Air M1 13"','8GB, 256GB SSD, Space Grey','KES 89,000','KES 96,000','EX-UK','b-black'),
 ('phone','#374151','#E1000B','#0A0A0A','PHONE','Samsung Galaxy S22','128GB, 8GB RAM, 5G','KES 54,900','','LOW STOCK','b-amber'),
]
def shop_elec():
    chk = lambda t, c=False: f'<div style="display:flex;align-items:center;gap:10px;font-size:14px;height:30px"><span style="width:18px;height:18px;border-radius:4px;{"background:#E1000B" if c else "border:1.5px solid #9CA3AF"};display:flex;align-items:center;justify-content:center">{TICK if c else ""}</span>{t}</div>'
    grp = lambda t, b: f'<div style="padding:16px 18px;border-top:1px solid #E5E7EB"><div style="font-weight:700;margin-bottom:8px">{t}</div>{b}</div>'
    side = f'''<div class="card" style="width:260px;flex:none;align-self:flex-start"><div style="padding:16px 18px;display:flex;justify-content:space-between;font-weight:800;font-size:16px"><span style="display:flex;gap:8px;align-items:center">{ic('filter',18)}Filters</span><span style="color:#E1000B;font-size:14px">Clear all</span></div>
{grp('Type', chk('Laptops',True)+chk('Phones',True)+chk('Tablets')+chk('Accessories'))}
{grp('Brand', chk('HP')+chk('Dell')+chk('Lenovo')+chk('Apple')+chk('Samsung')+chk('Tecno'))}
{grp('Condition', chk('Brand new',True)+chk('Ex-UK (refurbished)',True))}
{grp('RAM', chk('8GB')+chk('16GB')+chk('32GB'))}
{grp('Storage', chk('128GB')+chk('256GB')+chk('512GB+'))}
{grp('Price (KES)', '<div style="height:4px;background:#E1000B;border-radius:2px;margin:12px 6px"></div><div style="display:flex;gap:8px"><div class="input" style="flex:1">10,000</div><div class="input" style="flex:1">150,000</div></div>')}</div>'''
    tiles = ''.join(f'<div class="card" style="flex:1;padding:16px;display:flex;align-items:center;gap:12px"><span style="width:44px;height:44px;border-radius:10px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic(i,22,"#E1000B")}</span><div><div style="font-weight:700">{t}</div><div class="muted" style="font-size:13px">{s}</div></div></div>' for i,t,s in [('shield','Warranty included','6–12 months on every device'),('check','Tested &amp; graded','30-point check on ex-UK units'),('card','Pay your way','M-Pesa or card via Paystack'),('truck','Fast delivery','Nairobi same-day')])
    body = f'''{header('Laptops & Phones')}
<div class="wrap" style="padding-top:20px;padding-bottom:48px">
<div class="muted" style="font-size:14px">Home › <b style="color:#141414">Laptops &amp; Phones</b></div>
<div style="margin-top:14px;border-radius:18px;background:#0A0A0A;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:34px 44px;overflow:hidden">
<div style="max-width:560px"><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">LAPTOPS &amp; PHONES</div><div class="h" style="font-weight:800;font-size:44px;line-height:1.05;margin-top:8px">Work-ready laptops.<br><span style="color:#E1000B">Phones that last.</span></div><div style="color:#C9CDD3;margin-top:12px;font-size:16px">New and ex-UK devices from Dubai - tested, graded and covered by warranty.</div><div style="display:flex;gap:12px;margin-top:20px"><span class="btn btn-red">Shop laptops</span><span class="btn" style="background:#fff;color:#141414">Shop phones</span></div></div>
<div style="display:flex;align-items:flex-end;gap:8px">{device('laptop','#2B2F36','#E1000B','#141414',300)}{device('phone','#374151','#E1000B','#0A0A0A',130)}</div></div>
<div style="display:flex;gap:16px;margin-top:16px">{tiles}</div>
<div style="display:flex;gap:24px;margin-top:20px">{side}
<div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><div style="display:flex;gap:10px">{''.join(f'<span style="height:38px;padding:0 16px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('Laptops','background:#fff;border:1px solid #D1D5DB'),('Phones','background:#fff;border:1px solid #D1D5DB'),('Ex-UK deals','background:#fff;border:1px solid #D1D5DB')])}</div><div style="display:flex;gap:10px;align-items:center;font-size:14px"><span class="muted">Sort by</span><div class="input" style="width:170px;color:#141414">Featured <span class="dd">{ic('down',16)}</span></div></div></div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">{''.join(ecard(e, i%2==1) for i,e in enumerate(ELEC_ALL))}</div></div></div></div>
{footer()}'''
    return page('Laptops & Phones – Desktop', body)

# ---------------- CUSTOMER AUTH ----------------
def gbtn(h=50):
    return f'<span style="height:{h}px;border:1.5px solid #D1D5DB;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;gap:12px;font-weight:600;font-size:15px;color:#141414">{GOOGLE_G}Continue with Google</span>'
def divider(t='or'):
    return f'<div style="display:flex;align-items:center;gap:12px;color:#9CA3AF;font-size:13px"><span style="flex:1;height:1px;background:#E5E7EB"></span>{t}<span style="flex:1;height:1px;background:#E5E7EB"></span></div>'
def auth_desktop():
    body = f'''<div style="display:flex;min-height:900px;background:#fff">
<div style="width:620px;flex:none;position:relative;color:#fff;background:#0A0A0A;overflow:hidden">
<div style="position:absolute;inset:0;background:url({I['hero-cars']}) 20% center/cover;opacity:.55"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,10,10,.6),#0A0A0A 85%)"></div>
<div style="position:relative;padding:48px;display:flex;flex-direction:column;height:900px;justify-content:space-between">
<img src="{LOGOW}" style="height:90px;align-self:flex-start">
<div><div class="h" style="font-weight:800;font-size:46px;line-height:1.05">The right part.<br><span style="color:#E1000B">Any terrain.</span></div>
<div style="margin-top:28px;display:flex;flex-direction:column;gap:16px">{''.join(f'<div style="display:flex;gap:14px;align-items:center"><span style="width:42px;height:42px;border-radius:10px;background:rgba(225,0,11,.18);display:flex;align-items:center;justify-content:center">{ic(i,22,"#FF3B3B")}</span><div><div style="font-weight:700">{t}</div><div style="font-size:13px;color:#C9CDD3">{s}</div></div></div>' for i,t,s in [('car','Save your vehicles','See only parts that fit your 4x4'),('truck','Track every order','From Dubai to your door'),('shield','Secure checkout','M-Pesa, card and bank - fully encrypted')])}</div></div>
<div style="font-size:13px;color:#9CA3AF">© 2026 4x4 Parts Connect</div></div></div>
<div style="flex:1;display:flex;align-items:center;justify-content:center;background:#F3F4F6">
<div class="card" style="width:460px;padding:36px;display:flex;flex-direction:column;gap:18px;box-shadow:0 12px 32px rgba(10,10,10,.08)">
<div style="display:flex;background:#F3F4F6;border-radius:10px;padding:4px"><span style="flex:1;height:40px;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.08)">Sign in</span><span style="flex:1;display:flex;align-items:center;justify-content:center;font-weight:600;color:#6B7280">Create account</span></div>
<div><div class="h" style="font-weight:800;font-size:28px">Welcome back</div><div class="muted" style="font-size:15px;margin-top:4px">Sign in to track orders and check out faster.</div></div>
{gbtn()}
{divider('or sign in with email')}
<div><div class="lbl">Email</div><div class="input">you@example.com</div></div>
<div><div style="display:flex;justify-content:space-between"><div class="lbl">Password</div><b style="font-size:12px;color:#E1000B">Forgot password?</b></div><div class="input">••••••••<span class="dd">{ic('eye',18,'#6B7280')}</span></div></div>
<span class="btn btn-red" style="height:50px;font-size:16px">Sign in</span>
<span class="btn btn-out" style="height:46px">{ic('phone',18)}Use my phone number instead</span>
<div style="display:flex;gap:10px;align-items:flex-start;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:10px;padding:12px 14px;font-size:13px;color:#374151">{ic('lock',18,'#15803D',2)}<span>Your login is protected. We never see your Google password, and we'll never ask for your M-Pesa PIN.</span></div>
<div class="muted" style="font-size:12px;text-align:center">By continuing you agree to our <u>Terms</u> and <u>Privacy Policy</u>.</div>
</div></div></div>'''
    return page('Customer sign in – Desktop', body)

def phone_frame(inner, title):
    return page(title, f'<div style="height:844px;background:#fff;display:flex;flex-direction:column">{inner}</div>', 390)
def auth_mobile():
    inner = f'''<div style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between">{ic('chev',22,'#141414',2).replace('M9 6l6 6-6 6','M15 6l-6 6 6 6')}<img src="{LOGO}" style="height:40px"><span style="width:22px"></span></div>
<div style="padding:12px 24px;display:flex;flex-direction:column;gap:16px">
<div><div class="h" style="font-weight:800;font-size:28px">Sign in</div><div class="muted" style="font-size:14px;margin-top:4px">Track orders, save your vehicles and check out faster.</div></div>
{gbtn(52)}
{divider('or with email')}
<div><div class="lbl">Email</div><div class="input" style="height:50px">you@example.com</div></div>
<div><div class="lbl">Password</div><div class="input" style="height:50px">••••••••</div></div>
<span class="btn btn-red" style="height:52px;font-size:16px">Sign in</span>
<span class="btn btn-out" style="height:48px">{ic('phone',18)}Use phone number instead</span>
<div style="text-align:center;font-size:13px"><span class="muted">New here?</span> <b style="color:#E1000B">Create an account</b></div>
</div>
<div style="margin-top:auto;padding:20px 24px 30px;text-align:center;font-size:12px" class="muted">{ic('lock',14,'#15803D',2)} Secure sign-in, <u>Privacy</u></div>'''
    return phone_frame(inner, 'Customer sign in – Mobile')
def otp_mobile():
    boxes = ''.join(f'<span style="width:46px;height:56px;border-radius:10px;border:{"2px solid #E1000B" if i==3 else "1.5px solid #D1D5DB"};display:flex;align-items:center;justify-content:center;font-family:Saira,Inter;font-weight:800;font-size:24px">{d}</span>' for i,d in enumerate(['4','8','2','','','']))
    inner = f'''<div style="padding:18px 20px">{ic('chev',22,'#141414',2).replace('M9 6l6 6-6 6','M15 6l-6 6 6 6')}</div>
<div style="padding:12px 24px;display:flex;flex-direction:column;gap:20px">
<span style="width:64px;height:64px;border-radius:16px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic('phone',30,'#E1000B')}</span>
<div><div class="h" style="font-weight:800;font-size:28px">Enter your code</div><div class="muted" style="font-size:14px;margin-top:6px;line-height:1.5">We sent a 6-digit code by SMS to <b style="color:#141414">+254 7•• ••• 512</b></div></div>
<div style="display:flex;justify-content:space-between">{boxes}</div>
<div style="font-size:14px" class="muted">Didn't get it? <b style="color:#141414">Resend in 0:42</b></div>
<span class="btn btn-red" style="height:52px;font-size:16px">Verify &amp; continue</span>
<div style="display:flex;gap:10px;align-items:flex-start;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:10px;padding:12px;font-size:12px;color:#374151">{ic('shield',18,'#15803D',2)}<span>Never share this code. 4x4 Parts Connect staff will never ask for it.</span></div></div>'''
    return phone_frame(inner, 'Verify code – Mobile')

def account():
    nav = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:8px;font-weight:600;{"background:#FDE8E8;color:#E1000B" if i==0 else ""}">{ic(k,20,"#E1000B" if i==0 else "#374151")}{t}</div>' for i,(k,t) in enumerate([('box','My orders'),('car','My garage'),('heart','Wishlist'),('pin','Addresses'),('card','Payment methods'),('lock','Login &amp; security'),('logout','Sign out')]))
    def track(stage):
        st = ['Paid','Packed','In transit','Delivered']
        return '<div style="display:flex;align-items:center;margin-top:14px">' + ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:90px"><span style="width:26px;height:26px;border-radius:50%;background:{"#E1000B" if i<=stage else "#E5E7EB"};display:flex;align-items:center;justify-content:center">{TICK if i<=stage else ""}</span><span style="font-size:12px;font-weight:600;color:{"#141414" if i<=stage else "#9CA3AF"}">{t}</span></div>' + (f'<span style="flex:1;height:3px;background:{"#E1000B" if i<stage else "#E5E7EB"};margin-bottom:20px"></span>' if i<3 else '') for i,t in enumerate(st)) + '</div>'
    order = lambda no, dt, items, tot, stg, pl, img, inner='': f'''<div class="card" style="padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:800">Order {no}</div><div class="muted" style="font-size:13px">{dt}, {items}</div></div><div style="display:flex;gap:12px;align-items:center">{pl}<span class="h" style="font-weight:800;font-size:18px">{tot}</span></div></div>
<div style="display:flex;gap:20px;align-items:center"><div style="width:70px;height:70px;border:1px solid #E5E7EB;border-radius:8px;margin-top:14px;{img}">{inner}</div><div style="flex:1">{track(stg)}</div><div style="display:flex;flex-direction:column;gap:8px"><span class="btn btn-black" style="height:38px">Track order</span><span class="btn btn-out" style="height:38px">Invoice</span></div></div></div>'''
    body = f'''{header('')}
<div class="wrap" style="padding-top:24px;padding-bottom:48px;display:flex;gap:24px">
<div class="card" style="width:270px;flex:none;align-self:flex-start;padding:18px">
<div style="display:flex;gap:12px;align-items:center;padding-bottom:16px;border-bottom:1px solid #E5E7EB;margin-bottom:10px"><span style="width:48px;height:48px;border-radius:50%;background:#141414;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">JM</span><div><div style="font-weight:800">James M.</div><div class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center">{GOOGLE_G.replace('width="20" height="20"','width="14" height="14"')}Signed in with Google</div></div></div>{nav}</div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;justify-content:space-between;align-items:flex-end"><div><div class="h" style="font-weight:800;font-size:30px">My orders</div><div class="muted">Track deliveries and download invoices</div></div><div style="display:flex;gap:8px">{''.join(f'<span style="height:36px;padding:0 14px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('In progress','background:#fff;border:1px solid #D1D5DB'),('Delivered','background:#fff;border:1px solid #D1D5DB')])}</div></div>
{order('#4PC-10482','12 Dec 2026','3 items','KES 9,750',2,pill('In transit','blue'),f"background:#fff url({I['p-brakepads']}) center/contain no-repeat")}
{order('#4PC-10391','2 Dec 2026','1 item','KES 58,000',3,pill('Delivered','green'),'background:#F7F7F8;display:flex;align-items:center;justify-content:center',device('laptop','#2B2F36','#E1000B','#141414',60))}
<div style="display:flex;gap:16px">
<div class="card" style="flex:1;padding:20px"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>My garage</span><span style="color:#E1000B;font-size:14px">+ Add vehicle</span></div>
{''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #F3F4F6">{ic("car",24,"#E1000B")}<div style="flex:1"><div style="font-weight:700">{a}</div><div class="muted" style="font-size:13px">{b}</div></div><span style="color:#E1000B;font-weight:700;font-size:13px">Shop parts →</span></div>' for a,b in [('Toyota Land Cruiser Prado 150','2016, GRJ150, 2.8 diesel'),('Nissan Navara D40','2012, YD25')])}</div>
<div class="card" style="flex:1;padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:8px">Login &amp; security</div>
{''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #F3F4F6">{a}<div style="flex:1"><div style="font-weight:700">{b}</div><div class="muted" style="font-size:13px">{c}</div></div>{d}</div>' for a,b,c,d in [(GOOGLE_G,'Google account','james.m•••@gmail.com',pill('Connected','green')),(ic('phone',20,'#141414'),'SMS verification','+254 7•• ••• 512',toggle(True)),(ic('laptop',20,'#141414'),'Active devices','Chrome on Windows, Safari on iPhone','<b style="color:#E1000B;font-size:13px">Manage</b>')])}</div></div>
</div></div>
{footer()}'''
    return page('My account – Desktop', body)

# ---------------- ADMIN ----------------
ADMIN_NAV = [('grid','Overview'),('box','Orders'),('tag','Products'),('chat','Messages'),('users','Customers'),('card','Payments'),('truck','Shipping'),('edit','Content'),('star','Reviews'),('chart','Analytics'),('lock','Security &amp; team'),('settings','Settings')]
def admin_shell(active, title, sub, content, actions=''):
    nav = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:11px 14px;border-radius:8px;font-size:14px;font-weight:600;{"background:#E1000B;color:#fff" if t==active else "color:#C9CDD3"}">{ic(k,19,"#fff" if t==active else "#9CA3AF")}<span style="flex:1">{t}</span>{badge}</div>' for k,t,badge in [(k,t,{'Orders':'<span style="background:#fff;color:#E1000B;font-size:11px;font-weight:800;border-radius:9px;padding:1px 7px">12</span>' if active!='Orders' else '<span style="background:#fff;color:#E1000B;font-size:11px;font-weight:800;border-radius:9px;padding:1px 7px">12</span>','Messages':'<span style="background:#E1000B;color:#fff;font-size:11px;font-weight:800;border-radius:9px;padding:1px 7px">5</span>' if active!='Messages' else '<span style="background:#fff;color:#E1000B;font-size:11px;font-weight:800;border-radius:9px;padding:1px 7px">5</span>'}.get(t,'')) for k,t in ADMIN_NAV])
    body = f'''<div style="display:flex;min-height:1000px">
<div style="width:248px;flex:none;background:#0A0A0A;padding:22px 16px;display:flex;flex-direction:column;gap:4px">
<img src="{LOGOW}" style="height:58px;align-self:flex-start;margin:0 6px 4px">
<div style="font-size:11px;font-weight:800;letter-spacing:.14em;color:#6B7280;margin:14px 8px 8px">ADMIN</div>
{nav}
<div style="margin-top:auto;background:#141414;border:1px solid #262626;border-radius:12px;padding:14px;color:#C9CDD3;font-size:12px;line-height:1.5"><div style="display:flex;gap:8px;align-items:center;color:#fff;font-weight:700;font-size:13px">{ic('shield',16,'#22C55E',2)}Secure session</div>2FA verified, Auto sign-out after 30 min idle</div></div>
<div style="flex:1;background:#F3F4F6;display:flex;flex-direction:column">
<div style="height:68px;background:#fff;border-bottom:1px solid #E5E7EB;display:flex;align-items:center;gap:18px;padding:0 28px">
<div style="flex:1;max-width:460px;height:42px;border:1px solid #D1D5DB;border-radius:10px;display:flex;align-items:center;gap:10px;padding:0 14px;color:#6B7280;font-size:14px">{ic('search',18)}Search orders, products, customers…</div>
<div style="margin-left:auto;display:flex;gap:16px;align-items:center"><span style="height:30px;padding:0 10px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700">{ic('globe',14)}Kenya, KES</span>
<span style="position:relative">{ic('bell',22)}</span>
<div style="display:flex;gap:10px;align-items:center;padding-left:16px;border-left:1px solid #E5E7EB"><span style="width:38px;height:38px;border-radius:50%;background:#E1000B;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">AK</span><div style="font-size:13px;line-height:1.3"><div style="font-weight:700">Admin K.</div><div class="muted">Owner</div></div><span class="dd">{ic('down',16)}</span></div></div></div>
<div style="padding:26px 28px">
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:20px"><div><div class="h" style="font-weight:800;font-size:28px">{title}</div><div class="muted" style="font-size:14px;margin-top:2px">{sub}</div></div><div style="display:flex;gap:10px">{actions}</div></div>
{content}</div></div></div>'''
    return body

def table(cols, rows, widths=None):
    th = ''.join(f'<th style="text-align:left;padding:12px 16px;font-size:12px;font-weight:700;letter-spacing:.04em;color:#6B7280;background:#F9FAFB;border-bottom:1px solid #E5E7EB">{c}</th>' for c in cols)
    tr = ''.join('<tr>' + ''.join(f'<td style="padding:14px 16px;border-bottom:1px solid #F3F4F6;font-size:14px;vertical-align:middle">{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table style="width:100%;border-collapse:collapse"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'

def kpi(t, v, d, up=True, icn='chart'):
    return f'<div class="card" style="flex:1;padding:18px 20px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="muted" style="font-size:13px;font-weight:600">{t}</span><span style="width:36px;height:36px;border-radius:9px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic(icn,18,"#E1000B")}</span></div><div class="h" style="font-weight:800;font-size:28px;margin-top:6px">{v}</div><div style="font-size:12px;font-weight:700;color:{"#15803D" if up else "#B00009"};margin-top:2px">{d}</div></div>'

ORDERS = [
 ('#4PC-10488','Wanjiru K.','Front Brake Pads - Prado 150 ×1','KES 6,850','M-Pesa, SLK4H7Q2X1',pill('Paid','green'),pill('To pack','amber'),'Nairobi'),
 ('#4PC-10487','Otieno B.','HP EliteBook 840 G8 ×1','KES 58,650','Card, •••• 4417',pill('Paid','green'),pill('Packed','blue'),'Kisumu'),
 ('#4PC-10486','Mwangi Auto Garage','Oil Filter ×10, Air Filter ×4','KES 26,100','M-Pesa, pending',pill('Awaiting','amber'),pill('On hold','gray'),'Nakuru'),
 ('#4PC-10485','Achieng P.','Samsung Galaxy A55 5G ×1','KES 48,250','M-Pesa, SLK2B9W1R7',pill('Paid','green'),pill('Out for delivery','blue'),'Nairobi'),
 ('#4PC-10484','Kiprono D.','Shock Absorbers - Navara D40 ×1','KES 25,150','M-Pesa, pending',pill('Failed','red'),pill('Cancelled','red'),'Eldoret'),
 ('#4PC-10483','Njoroge S.','LED Headlight (R) - Fortuner ×1','KES 39,150','Card, •••• 9021',pill('Paid','green'),pill('Delivered','green'),'Nairobi'),
]
def admin_overview():
    bars = [42,55,38,61,70,48,66,74,59,81,77,63,88,92]
    chart = '<div style="display:flex;align-items:flex-end;gap:10px;height:190px;padding-top:10px">' + ''.join(f'<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:{b*1.9}px;border-radius:6px 6px 0 0;background:{"#E1000B" if i==len(bars)-1 else "#141414"};opacity:{1 if i==len(bars)-1 else .85}"></div><span style="font-size:11px" class="muted">{7+i}</span></div>' for i,b in enumerate(bars)) + '</div>'
    rows = [[f'<b>{o[0]}</b>', o[1], f'<b>{o[3]}</b>', o[5], o[6]] for o in ORDERS[:5]]
    low = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><div style="width:44px;height:44px;border-radius:8px;border:1px solid #E5E7EB;background:#fff url({I[k]}) center/contain no-repeat"></div><div style="flex:1"><div style="font-weight:700;font-size:14px">{n}</div><div class="muted" style="font-size:12px">SKU {s}</div></div>{pill(f"{q} left","red" if q<3 else "amber")}</div>' for k,n,s,q in [('p-disc','Brake Disc - LC200','TOY-LC2-BD-02',2),('p-shocks','Shocks - Navara D40','NIS-NAV-SA-01',3),('p-headlight','LED Headlight - Fortuner','TOY-FOR-HL-R',4)])
    msgs = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><span style="width:38px;height:38px;border-radius:50%;background:#141414;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center">{a}</span><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center;font-weight:700;font-size:14px">{n}{ic(ch,14,cc,2)}</div><div class="muted" style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{m}</div></div><span class="muted" style="font-size:12px">{t}</span></div>' for a,n,ch,cc,m,t in [('WK','Wanjiru K.','wa','#1FAF55','Is the Prado pad set front or rear?','2m'),('MA','Mwangi Auto','mail','#6B7280','Quote for 10 filters attached','18m'),('BO','Otieno B.','chat','#E1000B','When will my laptop arrive?','1h')])
    content = f'''<div style="display:flex;gap:16px">{kpi("Sales today","KES 184,300","▲ 12% vs yesterday",True,"chart")}{kpi("New orders","23","▲ 5 vs yesterday",True,"box")}{kpi("Awaiting payment","4","KES 61,400 outstanding",False,"card")}{kpi("Low stock items","7","Restock from Dubai",False,"tag")}</div>
<div style="display:flex;gap:16px;margin-top:16px">
<div class="card" style="flex:2;padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:800;font-size:17px">Sales – last 14 days</div><div class="muted" style="font-size:13px">Parts vs laptops &amp; phones</div></div><div style="display:flex;gap:6px">{''.join(f'<span style="height:32px;padding:0 12px;border-radius:8px;display:flex;align-items:center;font-size:13px;font-weight:600;{s}">{t}</span>' for t,s in [('7D','background:#fff;border:1px solid #D1D5DB'),('14D','background:#141414;color:#fff'),('30D','background:#fff;border:1px solid #D1D5DB')])}</div></div>{chart}</div>
<div class="card" style="flex:1;padding:20px"><div style="font-weight:800;font-size:17px">Sales by channel</div>
{''.join(f'<div style="margin-top:16px"><div style="display:flex;justify-content:space-between;font-size:14px"><span style="font-weight:600">{a}</span><b>{b}%</b></div><div style="height:8px;background:#F3F4F6;border-radius:4px;margin-top:6px"><div style="width:{b}%;height:8px;border-radius:4px;background:{c}"></div></div></div>' for a,b,c in [('4x4 parts',58,'#E1000B'),('Laptops',27,'#141414'),('Phones',15,'#6B7280')])}
<div style="margin-top:22px;font-weight:800;font-size:15px">Payments today</div>
{''.join(f'<div style="display:flex;justify-content:space-between;font-size:14px;padding:8px 0;border-bottom:1px solid #F3F4F6"><span>{a}</span><b>{b}</b></div>' for a,b in [('M-Pesa (Paystack)','KES 131,800'),('Card (Paystack)','KES 52,500')])}</div></div>
<div style="display:flex;gap:16px;margin-top:16px">
<div class="card" style="flex:2;overflow:hidden"><div style="display:flex;justify-content:space-between;padding:16px 20px"><span style="font-weight:800;font-size:17px">Recent orders</span><span style="color:#E1000B;font-weight:700;font-size:14px">View all →</span></div>{table(['ORDER','CUSTOMER','TOTAL','PAYMENT','STATUS'],rows)}</div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px"><div class="card" style="padding:18px 20px"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>Low stock</span><span style="color:#E1000B;font-size:13px">Reorder</span></div>{low}</div>
<div class="card" style="padding:18px 20px"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>Unread messages</span>{pill('5 new','red')}</div>{msgs}</div></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("download",16)}Export</span><span class="btn btn-red" style="height:40px">{ic("plus",16,"#fff",2.2)}Add product</span>'
    return page('Admin – Overview', admin_shell('Overview','Good morning, Admin','Here\'s what\'s happening in your store today.',content,acts))

def admin_orders():
    tabs = ''.join(f'<span style="padding:12px 2px;font-weight:700;font-size:14px;{"color:#E1000B;border-bottom:3px solid #E1000B" if i==0 else "color:#6B7280"}">{t} <span style="font-size:12px;background:#F3F4F6;color:#374151;border-radius:9px;padding:1px 7px;margin-left:4px">{n}</span></span>' for i,(t,n) in enumerate([('All',128),('Awaiting payment',4),('To pack',9),('Out for delivery',6),('Delivered',103),('Cancelled',6)]))
    rows = [[f'<span style="width:18px;height:18px;border:1.5px solid #9CA3AF;border-radius:4px;display:inline-block"></span>', f'<b>{o[0]}</b><div class="muted" style="font-size:12px">12 Dec, 10:{40-i*3:02d}</div>', o[1], f'<span style="font-size:13px">{o[2]}</span>', f'<b>{o[3]}</b>', f'<span style="font-size:13px">{o[4]}</span><div style="margin-top:4px">{o[5]}</div>', o[6], o[7], ic('dots',20)] for i,o in enumerate(ORDERS)]
    content = f'''<div class="card" style="overflow:hidden">
<div style="display:flex;gap:26px;padding:0 20px;border-bottom:1px solid #E5E7EB">{tabs}</div>
<div style="display:flex;gap:10px;padding:14px 20px;align-items:center"><div class="input" style="width:320px">{ic('search',16)} Search order #, customer, M-Pesa code</div><div class="input" style="width:160px;color:#141414">Last 30 days <span class="dd">{ic('down',14)}</span></div><div class="input" style="width:160px;color:#141414">All payments <span class="dd">{ic('down',14)}</span></div><div class="input" style="width:160px;color:#141414">All towns <span class="dd">{ic('down',14)}</span></div><span style="margin-left:auto" class="muted">6 of 128</span></div>
{table(['','ORDER','CUSTOMER','ITEMS','TOTAL','PAYMENT','FULFILMENT','DELIVER TO',''],rows)}
<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px"><div style="display:flex;gap:10px;align-items:center;font-size:14px"><span class="muted">With selected:</span><span class="btn btn-out" style="height:36px">{ic('print',16)}Print labels</span><span class="btn btn-out" style="height:36px">Mark as packed</span></div><div style="display:flex;gap:6px">{''.join(f'<span style="width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;{s}">{t}</span>' for t,s in [('1','background:#E1000B;color:#fff'),('2','border:1px solid #E5E7EB'),('3','border:1px solid #E5E7EB'),('…','border:1px solid #E5E7EB'),('22','border:1px solid #E5E7EB')])}</div></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("download",16)}Export CSV</span><span class="btn btn-red" style="height:40px">{ic("plus",16,"#fff",2.2)}Create order</span>'
    return page('Admin – Orders', admin_shell('Orders','Orders','Manage payments, packing and delivery.',content,acts))

def admin_order_detail():
    tl = ''.join(f'<div style="display:flex;gap:14px"><div style="display:flex;flex-direction:column;align-items:center"><span style="width:28px;height:28px;border-radius:50%;background:{"#E1000B" if d else "#E5E7EB"};display:flex;align-items:center;justify-content:center">{TICK if d else ""}</span>{"" if i==4 else f"<span style=\'width:2px;flex:1;min-height:26px;background:{chr(35)+"E1000B" if d else chr(35)+"E5E7EB"}\'></span>"}</div><div style="padding-bottom:16px"><div style="font-weight:700;font-size:14px;color:{"#141414" if d else "#9CA3AF"}">{t}</div><div class="muted" style="font-size:12px">{s}</div></div></div>' for i,(t,s,d) in enumerate([('Order placed','12 Dec, 10:40, Web',True),('Payment confirmed','M-Pesa SLK4H7Q2X1, 10:41',True),('Packed','By Peter (Stock), 11:20',True),('Out for delivery','Rider assigned, not yet',False),('Delivered','-',False)]))
    items = ''.join(f'<div style="display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid #F3F4F6"><div style="width:64px;height:64px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I[k]}) center/contain no-repeat"></div><div style="flex:1"><div style="font-weight:700">{n}</div><div class="muted" style="font-size:13px">SKU {s}, Qty {q}</div></div><b>{p}</b></div>' for k,n,s,q,p in [('p-brakepads','Front Brake Pads - Land Cruiser Prado 150','TOY-PRD-BP-01',1,'KES 6,500')])
    chat = ''.join(f'<div style="display:flex;justify-content:{"flex-end" if me else "flex-start"};margin:8px 0"><div style="max-width:75%;padding:10px 14px;border-radius:12px;font-size:14px;line-height:1.45;{"background:#141414;color:#fff" if me else "background:#F3F4F6"}">{m}<div style="font-size:11px;margin-top:4px;opacity:.6">{t}</div></div></div>' for me,m,t in [(False,'Hi, is this the front set for a 2016 Prado diesel?','10:35'),(True,'Yes - it fits your GRJ150 2.8 diesel. We\'ll pack it today.','10:37'),(False,'Great, paid via M-Pesa 👍','10:41')])
    content = f'''<div style="display:flex;gap:16px">
<div style="flex:2;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:800;font-size:17px">Items</div><div style="display:flex;gap:8px">{pill('Paid','green')}{pill('Packed','blue')}</div></div>{items}
<div style="display:flex;justify-content:flex-end"><div style="width:280px;font-size:14px">{''.join(f'<div style="display:flex;justify-content:space-between;padding:6px 0"><span class="muted">{a}</span><span>{b}</span></div>' for a,b in [('Subtotal','KES 6,500'),('Delivery – Nairobi','KES 350'),('VAT (incl.)','KES 945')])}<div style="display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #E5E7EB;font-weight:800;font-size:18px"><span>Total</span><span>KES 6,850</span></div></div></div></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:12px">Payment</div><div style="display:flex;gap:16px">{''.join(f'<div style="flex:1;background:#F9FAFB;border-radius:10px;padding:14px"><div class="muted" style="font-size:12px;font-weight:600">{a}</div><div style="font-weight:800;margin-top:4px">{b}</div></div>' for a,b in [('Method','M-Pesa via Paystack'),('Receipt','SLK4H7Q2X1'),('Phone','+254 7•• ••• 512'),('Amount','KES 6,850')])}</div>
<div style="display:flex;gap:10px;margin-top:14px;align-items:center"><span class="btn btn-out" style="height:38px">{ic('refresh',16)}Re-check with Paystack</span><span class="btn btn-out" style="height:38px;color:#B00009;border-color:#B00009">Refund…</span><span class="muted" style="font-size:12px;display:flex;gap:6px;align-items:center">{ic('lock',14,'#6B7280',2)}Refunds follow the Returns &amp; Refunds terms, need a 2FA code, logged</span></div></div>
<div class="card" style="padding:20px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:800;font-size:17px">Conversation</div><span style="display:flex;gap:6px;align-items:center;font-size:13px" class="muted">{ic('wa',16,'#1FAF55',2)}WhatsApp</span></div>{chat}
<div style="display:flex;gap:10px;margin-top:10px"><div class="input" style="flex:1">Reply to Wanjiru…</div><span class="btn btn-red" style="height:44px">{ic('send',16,'#fff',2)}Send</span></div></div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:14px">Order status</div>{tl}<span class="btn btn-red" style="width:100%;height:44px">Assign rider &amp; dispatch</span></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:12px">Customer</div><div style="display:flex;gap:12px;align-items:center"><span style="width:44px;height:44px;border-radius:50%;background:#141414;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">WK</span><div><div style="font-weight:700">Wanjiru K.</div><div class="muted" style="font-size:13px">4 orders, customer since 2026</div></div></div>
{''.join(f'<div style="display:flex;gap:10px;align-items:center;font-size:14px;margin-top:12px">{ic(i,16,"#6B7280")}{t}</div>' for i,t in [('phone','+254 7•• ••• 512'),('mail','wanjiru.k•••@gmail.com'),('pin','Kilimani, Nairobi'),('car','Prado 150, 2016, GRJ150')])}</div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:10px">Internal notes</div><div class="input" style="height:80px;align-items:flex-start;padding-top:10px">Only staff can see these notes…</div></div></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("print",16)}Invoice</span><span class="btn btn-out" style="height:40px">{ic("print",16)}Delivery label</span>'
    return page('Admin – Order detail', admin_shell('Orders','Order #4PC-10488','Placed 12 Dec 2026, 10:40, Wanjiru K., Nairobi',content,acts))

def admin_products():
    def thumb(k):
        if k.startswith('dev:'):
            kind = k[4:]
            return f'<div style="width:48px;height:48px;border:1px solid #E5E7EB;border-radius:8px;background:#F7F7F8;display:flex;align-items:center;justify-content:center">{device(kind,"#2B2F36","#E1000B","#141414",40)}</div>'
        return f'<div style="width:48px;height:48px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I[k]}) center/contain no-repeat"></div>'
    P = [('p-brakepads','Front Brake Pads - Prado 150','TOY-PRD-BP-01','4x4 parts › Brakes','KES 6,500','KES 4,100',24,True),
         ('dev:laptop','HP EliteBook 840 G8 (Ex-UK)','LAP-HP-840G8','Laptops','KES 58,000','KES 44,500',6,True),
         ('p-oilfilter','Oil Filter - Hilux / Prado','TOY-1KD-OF-01','4x4 parts › Filters','KES 1,450','KES 780',86,True),
         ('dev:phone','Samsung Galaxy A55 5G','PHN-SAM-A55','Phones','KES 47,900','KES 39,800',11,True),
         ('p-disc','Front Brake Disc - LC200','TOY-LC2-BD-02','4x4 parts › Brakes','KES 11,900','KES 7,600',2,True),
         ('p-headlight','LED Headlight (R) - Fortuner','TOY-FOR-HL-R','4x4 parts › Lights','KES 38,500','KES 27,000',4,False)]
    rows = [[f'<span style="width:18px;height:18px;border:1.5px solid #9CA3AF;border-radius:4px;display:inline-block"></span>', f'<div style="display:flex;gap:12px;align-items:center">{thumb(k)}<div><b>{n}</b><div class="muted" style="font-size:12px">SKU {s}</div></div></div>', f'<span style="font-size:13px">{c}</span>', f'<b>{p}</b>', f'<span class="muted">{cost}</span>', (pill(f'{q} in stock','green') if q>10 else pill(f'{q} left','red' if q<3 else 'amber')), f'<div style="display:flex;gap:8px;align-items:center">{toggle(on)}<span style="font-size:13px">{"Live" if on else "Hidden"}</span></div>', f'<span style="color:#E1000B;font-weight:700">Edit</span>'] for k,n,s,c,p,cost,q,on in P]
    tabs = ''.join(f'<span style="height:36px;padding:0 14px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('All products','background:#141414;color:#fff'),('4x4 parts','background:#fff;border:1px solid #D1D5DB'),('Laptops','background:#fff;border:1px solid #D1D5DB'),('Phones','background:#fff;border:1px solid #D1D5DB'),('Low stock (7)','background:#FDE8E8;color:#B00009'),('Hidden','background:#fff;border:1px solid #D1D5DB')])
    content = f'''<div class="card" style="overflow:hidden"><div style="display:flex;gap:10px;padding:16px 20px;align-items:center">{tabs}<div class="input" style="margin-left:auto;width:280px">{ic('search',16)} Search name or SKU</div></div>
{table(['','PRODUCT','CATEGORY','PRICE','COST','STOCK','STATUS',''],rows)}
<div style="display:flex;gap:10px;padding:14px 20px;align-items:center;font-size:14px"><span class="muted">With selected:</span><span class="btn btn-out" style="height:36px">Change price…</span><span class="btn btn-out" style="height:36px">Update stock</span><span class="btn btn-out" style="height:36px">Hide</span></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("upload",16)}Import CSV</span><span class="btn btn-red" style="height:40px">{ic("plus",16,"#fff",2.2)}Add product</span>'
    return page('Admin – Products', admin_shell('Products','Products','Parts, laptops and phones - prices, stock and visibility.',content,acts))

def admin_add_product():
    f = lambda l, v, w='1', dark=False: f'<div style="flex:{w}"><div class="lbl">{l}</div><div class="input" style="{"color:#141414" if dark else ""}">{v}</div></div>'
    sec = lambda t, b, sub='': f'<div class="card" style="padding:22px"><div style="font-weight:800;font-size:17px">{t}</div>{f"<div class=muted style=font-size:13px;margin-top:2px>{sub}</div>" if sub else ""}<div style="margin-top:16px;display:flex;flex-direction:column;gap:14px">{b}</div></div>'
    imgs = ''.join(f'<div style="width:110px;height:110px;border-radius:10px;border:1px solid #E5E7EB;background:#fff url({I[k]}) center/contain no-repeat;position:relative">{"<span class=\'badge b-black\' style=\'position:absolute;left:6px;top:6px\'>MAIN</span>" if i==0 else ""}</div>' for i,k in enumerate(['p-brakepads','p-disc'])) + f'<div style="width:110px;height:110px;border-radius:10px;border:2px dashed #D1D5DB;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#6B7280;font-size:12px">{ic("image",22)}Add photos</div>'
    compat = ''.join(f'<span style="height:32px;padding:0 12px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600">{t} ×</span>' for t in ['Toyota Land Cruiser Prado 150 (2009–2023)','Toyota FJ Cruiser','Lexus GX460'])
    left = (sec('Basic details', f'<div style="display:flex;gap:14px">{f("Product name *","Front Brake Pads - Toyota Land Cruiser Prado 150","2",True)}</div><div style="display:flex;gap:14px">{f("Product type *","4x4 part","1",True)}{f("Category *","Brakes › Brake pads","1",True)}{f("Brand","Toyota (genuine)","1",True)}</div><div><div class="lbl">Description</div><div class="input" style="height:96px;align-items:flex-start;padding-top:10px;white-space:normal;color:#141414">Genuine Toyota front brake pads for the Land Cruiser Prado 150. Built for heavy 4x4 use…</div></div>')
          + sec('Photos', f'<div style="display:flex;gap:12px">{imgs}</div><div class="muted" style="font-size:12px">JPG or PNG, at least 1000px. Drag to reorder.</div>')
          + sec('Fits these vehicles', f'<div class="input">{ic("search",16)} Search make, model or chassis code…</div><div style="display:flex;flex-wrap:wrap;gap:8px">{compat}</div><div class="muted" style="font-size:12px">For laptops &amp; phones this section becomes <b>Specifications</b> (CPU, RAM, storage, screen, battery, condition grade).</div>', 'Powers the “Shop by vehicle” search')
          + sec('Search engine listing (SEO)', f'<div style="border:1px solid #E5E7EB;border-radius:10px;padding:14px"><div style="color:#1A0DAB;font-size:17px">Front Brake Pads – Toyota Prado 150 | 4x4 Parts Connect Kenya</div><div style="color:#15803D;font-size:13px">4x4partsconnect.co.ke › brakes › prado-150-front-brake-pads</div><div style="font-size:13px;color:#4B5563;margin-top:4px">Genuine Toyota front brake pads for Land Cruiser Prado 150. In stock in Nairobi, delivered across Kenya. Pay with M-Pesa.</div></div><div style="display:flex;gap:14px">{f("Page title","Front Brake Pads – Toyota Prado 150 | 4x4 Parts Connect Kenya","2",True)}{f("URL","prado-150-front-brake-pads","1",True)}</div>', 'How this product appears on Google'))
    right = (sec('Status', f'<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600">Visible in store</span>{toggle(True)}</div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600">Featured on homepage</span>{toggle(False)}</div>')
           + sec('Pricing', f'<div style="display:flex;gap:12px">{f("Price (KES) *","6,500","1",True)}{f("Compare-at","7,800","1",True)}</div><div style="display:flex;gap:12px">{f("Cost per item","4,100","1",True)}<div style="flex:1"><div class="lbl">Margin</div><div class="input" style="color:#15803D;font-weight:700;background:#F0FDF4;border-color:#BBF7D0">KES 2,400, 37%</div></div></div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:14px">Price includes VAT (16%)</span>{toggle(True)}</div><div class="muted" style="font-size:12px;display:flex;gap:6px;align-items:center">{ic("lock",14,"#6B7280",2)}Only Owner &amp; Manager roles can change prices</div>')
           + sec('Inventory', f'<div style="display:flex;gap:12px">{f("SKU","TOY-PRD-BP-01","1",True)}{f("OEM part no.","04465-60320","1",True)}</div><div style="display:flex;gap:12px">{f("In stock","24","1",True)}{f("Alert me below","5","1",True)}</div><div style="display:flex;gap:12px">{f("Location","Nairobi store","1",True)}{f("Weight (kg)","2.1","1",True)}</div>')
           + sec('Selling in', f'<div style="display:flex;justify-content:space-between;align-items:center"><span>🇰🇪 Kenya, KES</span>{toggle(True)}</div><div style="display:flex;justify-content:space-between;align-items:center" class="muted"><span>🇺🇬 Uganda, UGX (coming soon)</span>{toggle(False)}</div><div style="display:flex;justify-content:space-between;align-items:center" class="muted"><span>🇹🇿 Tanzania, TZS (coming soon)</span>{toggle(False)}</div>'))
    content = f'<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:2;display:flex;flex-direction:column;gap:16px">{left}</div><div style="flex:1;display:flex;flex-direction:column;gap:16px">{right}</div></div>'
    acts = '<span class="btn btn-out" style="height:40px">Discard</span><span class="btn btn-out" style="height:40px">Save draft</span><span class="btn btn-red" style="height:40px">Save &amp; publish</span>'
    return page('Admin – Add product', admin_shell('Products','Add product','4x4 part, fill in the details and publish.',content,acts))

def admin_messages():
    convs = [('WK','Wanjiru K.','wa','Is the Prado pad set front or rear?','2m',True,True),('MA','Mwangi Auto Garage','mail','Quote for 10 oil filters attached','18m',True,False),('BO','Otieno B.','chat','When will my laptop arrive?','1h',True,False),('AP','Achieng P.','wa','Thank you, received the phone!','3h',False,False),('KD','Kiprono D.','wa','My M-Pesa payment failed, help','5h',True,False),('NS','Njoroge S.','chat','Do you have Fortuner left headlight?','1d',False,False)]
    cl = ''.join(f'<div style="display:flex;gap:12px;padding:14px 16px;border-bottom:1px solid #F3F4F6;{"background:#FDF2F2;border-left:3px solid #E1000B" if sel else ""}"><span style="width:42px;height:42px;flex:none;border-radius:50%;background:#141414;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;position:relative">{a}<span style="position:absolute;right:-2px;bottom:-2px;width:18px;height:18px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center">{ic(ch,12,{"wa":"#1FAF55","mail":"#6B7280","chat":"#E1000B"}[ch],2.2)}</span></span><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between"><b style="font-size:14px">{n}</b><span class="muted" style="font-size:12px">{t}</span></div><div style="font-size:13px;{"color:#141414;font-weight:600" if un else "color:#6B7280"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{m}</div></div></div>' for a,n,ch,m,t,un,sel in convs)
    msg = lambda me, m, t: f'<div style="display:flex;justify-content:{"flex-end" if me else "flex-start"};margin:10px 0"><div style="max-width:70%;padding:11px 15px;border-radius:14px;font-size:14px;line-height:1.45;{"background:#141414;color:#fff;border-bottom-right-radius:4px" if me else "background:#fff;border:1px solid #E5E7EB;border-bottom-left-radius:4px"}">{m}<div style="font-size:11px;margin-top:4px;opacity:.6">{t}</div></div></div>'
    prodcard = f'<div style="display:flex;justify-content:flex-end;margin:10px 0"><div style="width:300px;background:#141414;color:#fff;border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center"><div style="width:56px;height:56px;border-radius:8px;background:#fff url({I["p-brakepads"]}) center/contain no-repeat"></div><div style="flex:1;font-size:13px"><b>Front Brake Pads - Prado 150</b><div style="opacity:.7">KES 6,500, In stock</div></div><span class="btn btn-red" style="height:30px;padding:0 10px;font-size:12px">Pay link</span></div></div>'
    thread = msg(False,'Hi, is the Prado pad set front or rear? I have a 2016 Prado diesel.','10:35') + msg(True,'Hi Wanjiru! This set is for the front axle and fits your 2016 GRJ150 2.8 diesel.','10:36') + prodcard + msg(False,'Perfect, I\'ll pay now.','10:38')
    quick = ''.join(f'<span style="height:30px;padding:0 10px;border-radius:999px;border:1px solid #D1D5DB;background:#fff;display:flex;align-items:center;font-size:12px;font-weight:600;white-space:nowrap">{t}</span>' for t in ['Send product link','Send payment link','Ask for chassis no.','Delivery times'])
    content = f'''<div class="card" style="display:flex;height:760px;overflow:hidden">
<div style="width:330px;flex:none;border-right:1px solid #E5E7EB;display:flex;flex-direction:column"><div style="padding:14px 16px;display:flex;gap:8px;border-bottom:1px solid #E5E7EB">{''.join(f'<span style="height:32px;padding:0 12px;border-radius:999px;display:flex;align-items:center;font-size:13px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('Unread 5','background:#F3F4F6'),('WhatsApp','background:#F3F4F6'),('Web','background:#F3F4F6')])}</div>{cl}</div>
<div style="flex:1;display:flex;flex-direction:column;background:#F9FAFB">
<div style="height:64px;background:#fff;border-bottom:1px solid #E5E7EB;display:flex;align-items:center;justify-content:space-between;padding:0 20px"><div style="display:flex;gap:10px;align-items:center"><b>Wanjiru K.</b>{pill('WhatsApp','green')}</div><div style="display:flex;gap:10px;align-items:center;font-size:13px"><span class="muted">Assigned to</span><b>Mary (Sales)</b>{ic('dots',20)}</div></div>
<div style="flex:1;padding:16px 24px">{thread}</div>
<div style="background:#fff;border-top:1px solid #E5E7EB;padding:14px 20px"><div style="display:flex;gap:8px;margin-bottom:10px">{quick}</div><div style="display:flex;gap:10px"><div class="input" style="flex:1;height:48px">Type a reply…</div><span class="btn btn-red" style="height:48px">{ic('send',16,'#fff',2)}Send</span></div></div></div>
<div style="width:290px;flex:none;border-left:1px solid #E5E7EB;padding:20px;display:flex;flex-direction:column;gap:14px">
<div style="text-align:center"><span style="width:64px;height:64px;border-radius:50%;background:#141414;color:#fff;font-weight:800;font-size:20px;display:inline-flex;align-items:center;justify-content:center">WK</span><div style="font-weight:800;margin-top:8px">Wanjiru K.</div><div class="muted" style="font-size:13px">Kilimani, Nairobi</div></div>
<div style="display:flex;gap:8px">{''.join(f'<div style="flex:1;background:#F9FAFB;border-radius:10px;padding:10px;text-align:center"><div class="h" style="font-weight:800;font-size:18px">{a}</div><div class="muted" style="font-size:11px">{b}</div></div>' for a,b in [('4','Orders'),('KES 41k','Spent')])}</div>
<div><div style="font-weight:700;font-size:14px;margin-bottom:6px">Vehicle</div><div style="font-size:13px;display:flex;gap:8px;align-items:center">{ic('car',16,'#E1000B')}Prado 150, 2016, GRJ150</div></div>
<div><div style="font-weight:700;font-size:14px;margin-bottom:6px">Recent orders</div>{''.join(f'<div style="display:flex;justify-content:space-between;font-size:13px;padding:8px 0;border-bottom:1px solid #F3F4F6"><span>{a}</span>{b}</div>' for a,b in [('#4PC-10488',pill('Paid','green')),('#4PC-10211',pill('Delivered','gray'))])}</div>
<span class="btn btn-out" style="height:40px">Create order for customer</span></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("settings",16)}Auto-replies</span>'
    return page('Admin – Messages', admin_shell('Messages','Messages','WhatsApp, website chat and email in one inbox.',content,acts))

def admin_payments():
    tx = [('SLK4H7Q2X1','12 Dec 10:41','#4PC-10488','M-Pesa','+254 7•• ••• 512','KES 6,850',pill('Confirmed','green')),
          ('ch_3Q•••8KdA','12 Dec 10:12','#4PC-10487','Card','Visa •••• 4417','KES 58,650',pill('Confirmed','green')),
          ('SLK2B9W1R7','12 Dec 09:58','#4PC-10485','M-Pesa','+254 7•• ••• 093','KES 48,250',pill('Confirmed','green')),
          ('-','12 Dec 09:40','#4PC-10484','M-Pesa','+254 7•• ••• 761','KES 25,150',pill('Failed','red')),
          ('-','11 Dec 16:22','#4PC-10486','M-Pesa','+254 7•• ••• 340','KES 26,100',pill('Pending','amber')),
          ('SLJ9C4T0M2','11 Dec 14:03','#4PC-10301','M-Pesa','+254 7•• ••• 228','KES 3,200',pill('Refunded','gray'))]
    rows = [[f'<span style="font-family:monospace;font-size:13px">{a}</span>', f'<span class="muted" style="font-size:13px">{b}</span>', f'<b>{c}</b>', d, f'<span style="font-size:13px">{e}</span>', f'<b>{f_}</b>', g, ic('dots',20)] for a,b,c,d,e,f_,g in tx]
    content = f'''<div style="display:flex;gap:16px">{kpi("Received today","KES 184,300","42 payments",True,"card")}{kpi("M-Pesa via Paystack","KES 131,800","Auto-confirmed by Paystack",True,"phone")}{kpi("Pending / unmatched","KES 61,400","4 need review",False,"refresh")}{kpi("Refunds (30 days)","KES 9,800","3 refunds",False,"return")}</div>
<div style="display:flex;gap:16px;margin-top:16px">
<div class="card" style="flex:3;overflow:hidden"><div style="display:flex;gap:10px;padding:14px 20px;align-items:center"><span style="font-weight:800;font-size:17px">Transactions</span><div class="input" style="margin-left:auto;width:280px">{ic('search',16)} M-Pesa code, order or phone</div><div class="input" style="width:150px;color:#141414">All methods <span class="dd">{ic('down',14)}</span></div></div>
{table(['REFERENCE','DATE','ORDER','METHOD','FROM','AMOUNT','STATUS',''],rows)}</div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px">Payment methods</div>{''.join(f'<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #F3F4F6"><div style="display:flex;gap:10px;align-items:center"><div style="display:flex;gap:4px">{paylogos(14, True, ns)}</div><div><div style="font-weight:700;font-size:14px">{a}</div><div class="muted" style="font-size:12px">{b}</div></div></div>{toggle(on)}</div>' for ns,a,b,on in [(('mpesa',),'M-Pesa','Through Paystack, prompt to phone',True),(('visa','mastercard'),'Card','Visa, Mastercard through Paystack',True)])}</div>
<div class="card" style="padding:20px;background:#0A0A0A;color:#fff;border-color:#0A0A0A"><div style="display:flex;gap:8px;align-items:center;font-weight:800">{ic('shield',18,'#22C55E',2)}Payment security</div><div style="font-size:13px;color:#C9CDD3;line-height:1.6;margin-top:8px">Card and M-Pesa details are handled by Paystack and never touch our servers. Refunds follow the Returns &amp; Refunds terms, need a 2FA code and are written to the audit log.</div></div></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("download",16)}Statement</span><span class="btn btn-black" style="height:40px">{ic("refresh",16,"#fff",2)}Sync with Paystack</span>'
    return page('Admin – Payments', admin_shell('Payments','Payments','M-Pesa and card payments through Paystack.',content,acts))

def admin_security():
    team = [('AK','Admin K.','Owner','owner@4x4partsconnect.co.ke',True,'Now'),('MW','Mary W.','Sales','mary@4x4partsconnect.co.ke',True,'5 min ago'),('PO','Peter O.','Stock','peter@4x4partsconnect.co.ke',True,'1 h ago'),('DN','David N.','Manager','david@4x4partsconnect.co.ke',False,'Invited')]
    rows = [[f'<div style="display:flex;gap:10px;align-items:center"><span style="width:36px;height:36px;border-radius:50%;background:#141414;color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center">{a}</span><div><b>{n}</b><div class="muted" style="font-size:12px">{e}</div></div></div>', pill(r,'black' if r=='Owner' else 'gray'), pill('2FA on','green') if tf else pill('2FA required','amber'), f'<span class="muted" style="font-size:13px">{la}</span>', '<span style="color:#E1000B;font-weight:700">Edit</span>'] for a,n,r,e,tf,la in team]
    perms = ['View orders','Update order status','Message customers','Add / edit products','Change prices','Issue refunds','Manage team &amp; security']
    roles = ['Owner','Manager','Sales','Stock']
    grid = [[1,1,1,1],[1,1,1,1],[1,1,1,0],[1,1,0,1],[1,1,0,0],[1,1,0,0],[1,0,0,0]]
    mark = lambda v: f'<span style="width:22px;height:22px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:{"#E1000B" if v else "#F3F4F6"}">{TICK if v else ""}</span>'
    prow = [[p] + [mark(v) for v in g] for p,g in zip(perms,grid)]
    sets = [('Require 2FA for all staff','Authenticator app or SMS code at every sign-in',True),('Auto sign-out','After 30 minutes of inactivity',True),('New-device alerts','Email the owner when staff sign in from a new device',True),('Restrict admin to Kenya IPs','Block admin sign-ins from other countries',False),('Confirm sensitive actions','Refunds, price changes and payouts need a fresh 2FA code',True)]
    st = ''.join(f'<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid #F3F4F6"><div><div style="font-weight:700;font-size:14px">{a}</div><div class="muted" style="font-size:12px">{b}</div></div>{toggle(on)}</div>' for a,b,on in sets)
    log = ''.join(f'<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #F3F4F6;font-size:13px"><span class="muted" style="width:90px;flex:none">{t}</span><span style="flex:1"><b>{w}</b> {a}</span><span class="muted" style="font-family:monospace;font-size:12px">{ip}</span></div>' for t,w,a,ip in [('10:52','Admin K.','changed price of TOY-PRD-BP-01 KES 6,900 → 6,500','41.90.•.•'),('10:41','System','Paystack confirmed M-Pesa payment for #4PC-10488','Paystack'),('09:15','Mary W.','signed in, Chrome, Windows, 2FA ✓','105.163.•.•'),('08:02','-','blocked sign-in attempt for peter@… (wrong code ×3)','196.201.•.•')])
    content = f'''<div style="display:flex;gap:16px">
<div style="flex:3;display:flex;flex-direction:column;gap:16px">
<div class="card" style="overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:center;padding:16px 20px"><span style="font-weight:800;font-size:17px">Team members</span><span class="btn btn-red" style="height:38px">{ic('plus',16,'#fff',2.2)}Invite staff</span></div>{table(['MEMBER','ROLE','SECURITY','LAST ACTIVE',''],rows)}</div>
<div class="card" style="overflow:hidden"><div style="padding:16px 20px;font-weight:800;font-size:17px">Role permissions</div>{table(['PERMISSION']+[r.upper() for r in roles],prow)}</div></div>
<div style="flex:2;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px">Security settings</div>{st}</div>
<div class="card" style="padding:20px"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>Audit log</span><span style="color:#E1000B;font-size:13px">View all</span></div>{log}</div></div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("laptop",16)}Active sessions (3)</span>'
    return page('Admin – Security & team', admin_shell('Security &amp; team','Security &amp; team','Who can do what - and a record of everything they did.',content,acts))

def admin_login():
    boxes = ''.join(f'<span style="width:52px;height:60px;border-radius:10px;border:{"2px solid #E1000B" if i==2 else "1.5px solid #D1D5DB"};display:flex;align-items:center;justify-content:center;font-family:Saira,Inter;font-weight:800;font-size:26px">{d}</span>' for i,d in enumerate(['7','3','','','','']))
    card = lambda step, inner: f'<div class="card" style="width:440px;padding:34px;display:flex;flex-direction:column;gap:16px;box-shadow:0 12px 32px rgba(0,0,0,.3)"><div style="display:flex;justify-content:space-between;align-items:center"><img src="{LOGO}" style="height:52px"><span style="font-size:12px;font-weight:800;color:#6B7280">STEP {step} OF 2</span></div>{inner}</div>'
    s1 = card(1, f'''<div><div class="h" style="font-weight:800;font-size:26px">Staff sign in</div><div class="muted" style="font-size:14px;margin-top:4px">Admin access is for invited staff only.</div></div>
<div><div class="lbl">Work email</div><div class="input" style="color:#141414">mary@4x4partsconnect.co.ke</div></div>
<div><div class="lbl">Password</div><div class="input" style="color:#141414">•••••••••••• <span class="dd">{ic('eye',18,'#6B7280')}</span></div></div>
<span class="btn btn-red" style="height:50px;font-size:16px">Continue</span>
{divider()}
<span style="height:48px;border:1.5px solid #D1D5DB;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:12px;font-weight:600">{GOOGLE_G}Sign in with Google Workspace</span>
<div class="muted" style="font-size:12px;text-align:center">Only @4x4partsconnect.co.ke accounts are allowed.</div>''')
    s2 = card(2, f'''<span style="width:60px;height:60px;border-radius:14px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic('key',28,'#E1000B')}</span>
<div><div class="h" style="font-weight:800;font-size:26px">Two-step verification</div><div class="muted" style="font-size:14px;margin-top:4px;line-height:1.5">Enter the 6-digit code from your authenticator app.</div></div>
<div style="display:flex;justify-content:space-between">{boxes}</div>
<div style="display:flex;gap:10px;align-items:center;font-size:14px"><span style="width:18px;height:18px;border-radius:4px;border:1.5px solid #9CA3AF"></span>Trust this device for 30 days</div>
<span class="btn btn-red" style="height:50px;font-size:16px">Verify &amp; sign in</span>
<div style="font-size:13px;text-align:center"><span class="muted">Lost your phone?</span> <b style="color:#E1000B">Use a backup code</b></div>''')
    body = f'''<div style="min-height:900px;background:#0A0A0A;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px">
<div style="position:absolute;inset:0;background:url({I['engine-bay']}) center/cover;opacity:.18"></div>
<div style="position:relative;text-align:center;color:#fff"><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">4x4 PARTS CONNECT, ADMIN</div><div class="h" style="font-weight:800;font-size:34px;margin-top:6px">Secure staff access</div></div>
<div style="position:relative;display:flex;gap:28px;align-items:center">{s1}<span style="color:#6B7280">{ic('chev',32,'#6B7280',2)}</span>{s2}</div>
<div style="position:relative;display:flex;gap:28px;color:#9CA3AF;font-size:13px">{''.join(f'<span style="display:flex;gap:8px;align-items:center">{ic(i,16,"#22C55E",2)}{t}</span>' for i,t in [('lock','Encrypted connection (HTTPS)'),('key','2FA required for all staff'),('shield','5 failed tries → account locked for 15 min'),('eye','Every sign-in is logged')])}</div></div>'''
    return page('Admin – Sign in (2FA)', body)

out2 = {
 '7-laptops-phones-desktop': shop_elec(),
 '8-sign-in-desktop': auth_desktop(),
 '9-sign-in-mobile': auth_mobile(),
 '10-verify-code-mobile': otp_mobile(),
 '11-my-account-desktop': account(),
 'A0-admin-sign-in': admin_login(),
 'A1-admin-overview': admin_overview(),
 'A2-admin-orders': admin_orders(),
 'A3-admin-order-detail': admin_order_detail(),
 'A4-admin-products': admin_products(),
 'A5-admin-add-product': admin_add_product(),
 'A6-admin-messages': admin_messages(),
 'A7-admin-payments': admin_payments(),
 'A8-admin-security-team': admin_security(),
}
for k, v in out2.items():
    open(D + 'html/' + k + '.html', 'w').write(v)
    print(k, len(v) // 1024, 'KB')
