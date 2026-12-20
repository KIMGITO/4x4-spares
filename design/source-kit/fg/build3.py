import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build2.py')).read().split("out2 = {")[0])

def stars(n, size=16):
    full = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#F59E0B" stroke="#F59E0B"/>'
    empty = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#E5E7EB" stroke="#E5E7EB"/>'
    return '<span style="display:inline-flex;gap:2px">' + ''.join(f'<svg width="{size}" height="{size}" viewBox="0 0 24 24">{full if i < n else empty}</svg>' for i in range(5)) + '</span>'

def radio(on):
    return f'<span style="width:20px;height:20px;flex:none;border-radius:50%;border:{"6px solid #E1000B" if on else "2px solid #9CA3AF"};background:#fff"></span>'

# ---------------- CHECKOUT WITH DUBAI SHIPPING ----------------
def checkout_shipping():
    steps = ''.join(f'<div style="display:flex;align-items:center;gap:10px"><span style="width:36px;height:36px;border-radius:50%;{s};display:flex;align-items:center;justify-content:center;font-weight:800">{n}</span><span style="font-weight:700;{"" if i<2 else "color:#9CA3AF"}">{t}</span></div>' + ('<span style="width:70px;height:2px;background:#D1D5DB"></span>' if i<3 else '') for i,(n,t,s) in enumerate([('✓','Cart','background:#15803D;color:#fff'),('2','Delivery &amp; shipping','background:#E1000B;color:#fff'),('3','Payment','background:#E5E7EB;color:#6B7280'),('4','Confirm','background:#E5E7EB;color:#6B7280')]))
    meth = lambda on, icn, t, sub, eta, price, tag='': f'''<div style="display:flex;gap:16px;align-items:center;padding:16px 18px;border-radius:12px;border:{"2px solid #E1000B;background:#FFF5F5" if on else "1px solid #E5E7EB;background:#fff"}">{radio(on)}<span style="width:44px;height:44px;border-radius:10px;background:{"#FDE8E8" if on else "#F3F4F6"};display:flex;align-items:center;justify-content:center">{ic(icn,22,"#E1000B" if on else "#374151")}</span><div style="flex:1"><div style="display:flex;gap:8px;align-items:center;font-weight:800">{t}{tag}</div><div class="muted" style="font-size:13px;margin-top:2px">{sub}</div></div><div style="text-align:right"><div style="font-weight:800">{price}</div><div style="font-size:13px;color:#15803D;font-weight:700;display:flex;gap:6px;align-items:center;justify-content:flex-end">{ic('calendar',14,'#15803D',2)}{eta}</div></div></div>'''
    route = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:120px;text-align:center"><span style="width:40px;height:40px;border-radius:50%;background:{c};display:flex;align-items:center;justify-content:center">{ic(i,20,"#fff",2)}</span><span style="font-weight:700;font-size:13px">{t}</span><span class="muted" style="font-size:12px">{d}</span></div>' + ('<span style="flex:1;height:2px;margin-bottom:44px;background:repeating-linear-gradient(90deg,#E1000B 0 6px,transparent 6px 12px)"></span>' if k<3 else '') for k,(i,t,d,c) in enumerate([('box','Packed in Dubai','1–2 days','#141414'),('plane','Flight to Nairobi','2–3 days','#E1000B'),('shield','Customs cleared','2–3 days','#141414'),('truck','Delivered to you','1–2 days','#141414')]))
    line = lambda a, b, note='', bold=False: f'<div style="display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;{"font-weight:800;font-size:20px" if bold else "font-size:14px"}"><span><span class="{"" if bold else "muted"}">{a}</span>{f"<div style=font-size:11px;color:#9CA3AF;margin-top:2px>{note}</div>" if note else ""}</span><span>{b}</span></div>'
    body = f'''{header('')}
<div class="wrap" style="padding-top:24px;padding-bottom:48px">
<div style="display:flex;justify-content:center;align-items:center;gap:14px">{steps}</div>
<div style="display:flex;gap:24px;margin-top:28px">
<div style="flex:1;display:flex;flex-direction:column;gap:20px">
<div class="card" style="padding:22px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:14px">Deliver to</div>
<div style="display:flex;gap:14px"><div style="flex:1"><div class="lbl">Town / city</div><div class="input" style="color:#141414">Nakuru<span class="dd">{ic('down',16)}</span></div></div><div style="flex:2"><div class="lbl">Address or landmark</div><div class="input" style="color:#141414">Section 58, near Naivas</div></div><div style="flex:1"><div class="lbl">Phone</div><div class="input" style="color:#141414">+254 7XX XXX XXX</div></div></div></div>
<div class="card" style="padding:22px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div class="h" style="font-weight:800;font-size:20px">Shipping from Dubai</div><span class="muted" style="font-size:13px;display:flex;gap:6px;align-items:center">{ic('box',16)}Total weight 2.1 kg, 1 box</span></div>
<div class="muted" style="font-size:14px;margin-bottom:14px">Your parts ship from our Dubai warehouse. Choose how fast you need them.</div>
<div style="display:flex;flex-direction:column;gap:10px">
{meth(False,'plane','Air express','Fastest, tracked flight','Arrives 29 Dec – 2 Jan','KES 4,200')}
{meth(True,'plane','Air economy','Best value for most parts','Arrives 3 – 9 Jan','KES 2,650','<span class="badge b-red" style="font-size:10px">RECOMMENDED</span>')}
{meth(False,'ship','Sea freight','For heavy or bulky items','Arrives 25 Jan – 10 Feb','KES 1,300')}</div>
<div style="margin-top:20px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:12px;padding:18px 20px"><div style="font-weight:800;font-size:14px;margin-bottom:14px">Your parcel's journey, Air economy</div><div style="display:flex;align-items:flex-start">{route}</div></div></div>
<div class="card" style="padding:18px 22px;display:flex;gap:14px;align-items:flex-start;background:#F0FDF4;border-color:#BBF7D0">{ic('check',22,'#15803D',2)}<div style="font-size:14px;line-height:1.55;color:#374151"><b>This is your final price.</b> Shipping, import duty, VAT and clearing are all included — nothing more to pay when your parcel arrives. Payments are processed securely by Paystack (M-Pesa or card).</div></div>
</div>
<div style="width:390px;flex:none;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:22px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:8px">Order summary</div>
<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><div style="width:54px;height:54px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I['p-brakepads']}) center/contain no-repeat"></div><div style="flex:1;font-size:13px"><b>Front Brake Pads — Prado 150</b><div class="muted">Qty 1, ships from Dubai</div></div><b style="font-size:14px">KES 6,500</b></div>
<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><div style="width:54px;height:54px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I['p-oilfilter']}) center/contain no-repeat"></div><div style="flex:1;font-size:13px"><b>Oil Filter — Hilux / Prado</b><div class="muted">Qty 2, in Nairobi stock</div></div><b style="font-size:14px">KES 2,900</b></div>
<div style="margin-top:8px">{line('Items (3)','KES 9,400')}{line('Air economy shipping','KES 2,650','2.1 kg chargeable weight')}{line('Import duty &amp; VAT','KES 1,380','Included — no extra charges on arrival')}{line('Clearing &amp; handling','KES 500')}{line('Delivery to Nakuru','KES 650')}</div>
<div style="border-top:1px dashed #D1D5DB;margin:8px 0"></div>{line('Total','KES 14,580','',True)}
<div style="display:flex;gap:8px;align-items:center;font-size:13px;color:#15803D;font-weight:700;margin-top:4px">{ic('calendar',16,'#15803D',2)}Estimated arrival: 3 – 9 Jan 2027</div>
<span class="btn btn-red" style="width:100%;height:52px;font-size:16px;margin-top:16px">Continue to payment</span>
<div class="muted" style="font-size:12px;text-align:center;margin-top:10px">Price held for 30 minutes. The exchange rate stays locked for this order while you pay.</div></div>
<div class="card" style="padding:18px 20px;display:flex;gap:12px;align-items:center"><span style="width:44px;height:44px;border-radius:10px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic('truck',22,'#E1000B')}</span><div style="font-size:13px"><b>Heavy or bulky item?</b><div class="muted">Engines, gearboxes and body panels need a quote — submit the order and we'll send your price.</div></div></div>
</div></div></div>
{footer()}'''
    return page('Checkout – Shipping from Dubai', body)

# ---------------- APPROVE PRICE (MOBILE) ----------------
def approve_mobile():
    row = lambda a, old, new, chg=False: f'<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F3F4F6;font-size:14px"><span class="muted">{a}</span><span>{f"<s style=color:#9CA3AF;margin-right:8px>{old}</s>" if chg else ""}<b style="{"color:#E1000B" if chg else ""}">{new}</b></span></div>'
    inner = f'''<div style="padding:14px 20px;display:flex;justify-content:center;border-bottom:1px solid #E5E7EB"><img src="{LOGO}" style="height:40px"></div>
<div style="padding:20px;display:flex;flex-direction:column;gap:16px">
<span style="align-self:flex-start">{pill('Action needed','amber')}</span>
<div><div class="h" style="font-weight:800;font-size:26px;line-height:1.15">Your order total has changed</div><div class="muted" style="font-size:14px;margin-top:6px">Order #4PC-10492, Hi Wanjiru</div></div>
<div class="card" style="padding:14px 16px;background:#F9FAFB"><div style="font-weight:700;font-size:14px;margin-bottom:4px">Why it changed</div><div style="font-size:14px;line-height:1.5;color:#374151">The parcel weighed 3.4 kg at the Dubai warehouse, not 2.1 kg as estimated, so air shipping costs more.</div></div>
<div>{row('Items','','KES 6,500')}{row('Air economy shipping','KES 2,650','KES 4,290',True)}{row('Duty &amp; VAT (est.)','','KES 1,380')}{row('Clearing &amp; delivery','','KES 1,150')}
<div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:800;font-size:18px"><span>New total</span><span>KES 13,320</span></div>
<div style="display:flex;justify-content:space-between;font-size:14px;background:#FDE8E8;border-radius:10px;padding:10px 12px"><span>You already paid KES 11,680</span><b style="color:#E1000B">Pay KES 1,640</b></div></div>
<span class="btn btn-red" style="height:52px;font-size:16px">Approve &amp; pay KES 1,640 with M-Pesa</span>
<span class="btn btn-out" style="height:48px">Decline and cancel order</span>
<div class="muted" style="font-size:12px;text-align:center;line-height:1.5">If you decline, your order is cancelled and you get a full refund. This offer expires on 24 Dec at 18:00.</div>
<div style="text-align:center;font-size:14px"><b style="color:#1FAF55;display:inline-flex;gap:6px;align-items:center">{ic('wa',16,'#1FAF55',2)}Questions? Chat with us</b></div></div>'''
    return page('Approve new price – Mobile', f'<div style="min-height:844px;background:#fff">{inner}</div>', 390)

# ---------------- ORDER TRACKING ----------------
def tracking():
    st = [('Order placed','20 Dec, 10:40','check',True,''),('Payment confirmed','20 Dec, 10:41, M-Pesa SLL7K2…','card',True,''),('Packed in Dubai','21 Dec, 1 box, 2.1 kg','box',True,''),('Flying to Nairobi','23 Dec, Emirates SkyCargo, AWB 176-1234 5675','plane',True,'now'),('Arrived in Kenya','Estimated 26 Dec','pin',False,''),('Customs cleared','Estimated 27 – 29 Dec','shield',False,''),('Out for delivery','Estimated 2 – 3 Jan','truck',False,''),('Delivered','Estimated 3 – 9 Jan','home',False,'')]
    IC['home'] = '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>'
    tl = ''.join(f'''<div style="display:flex;gap:16px"><div style="display:flex;flex-direction:column;align-items:center"><span style="width:40px;height:40px;border-radius:50%;flex:none;background:{"#E1000B" if now else ("#141414" if d else "#fff")};border:{"none" if d else "2px dashed #D1D5DB"};display:flex;align-items:center;justify-content:center;{"box-shadow:0 0 0 6px #FDE8E8" if now else ""}">{ic(i,20,"#fff" if d else "#9CA3AF",2)}</span>{"" if k==len(st)-1 else f'<span style="width:2px;flex:1;min-height:30px;background:{"#141414" if d and not now else "#E5E7EB"}"></span>'}</div><div style="padding:8px 0 20px"><div style="font-weight:800;font-size:16px;color:{"#141414" if d else "#6B7280"}">{t}{" <span class=\'badge b-red\' style=\'font-size:10px;margin-left:6px\'>IN PROGRESS</span>" if now else ""}</div><div class="muted" style="font-size:13px;margin-top:2px">{s}</div></div></div>''' for k,(t,s,i,d,now) in enumerate([(a,b,c,d,e=='now') for a,b,c,d,e in st]))
    body = f'''{header('')}
<div class="wrap" style="padding-top:24px;padding-bottom:48px">
<div class="muted" style="font-size:14px">My account › My orders › <b style="color:#141414">#4PC-10492</b></div>
<div style="display:flex;gap:24px;margin-top:16px">
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div style="background:#0A0A0A;color:#fff;border-radius:16px;padding:28px 32px;position:relative;overflow:hidden"><div style="position:absolute;right:-30px;top:-20px;opacity:.12">{ic('plane',220,'#fff',1)}</div><div style="position:relative">
<div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">ORDER #4PC-10492</div><div class="h" style="font-weight:800;font-size:34px;margin-top:6px">Arriving 3 – 9 January</div><div style="color:#C9CDD3;margin-top:6px">Your parcel is on a flight from Dubai to Nairobi.</div>
<div style="display:flex;align-items:center;gap:14px;margin-top:22px"><div><div style="font-weight:800;font-size:20px">DXB</div><div style="font-size:12px;color:#9CA3AF">Dubai</div></div><div style="flex:1;height:6px;border-radius:3px;background:#262626;position:relative"><div style="width:52%;height:6px;border-radius:3px;background:#E1000B"></div><span style="position:absolute;left:52%;top:-11px;margin-left:-14px;width:28px;height:28px;border-radius:50%;background:#E1000B;display:flex;align-items:center;justify-content:center">{ic('plane',16,'#fff',2)}</span></div><div style="text-align:right"><div style="font-weight:800;font-size:20px">NBO</div><div style="font-size:12px;color:#9CA3AF">Nairobi</div></div></div></div></div>
<div class="card" style="padding:26px 28px"><div class="h" style="font-weight:800;font-size:20px;margin-bottom:16px">Shipment progress</div>{tl}</div></div>
<div style="width:360px;flex:none;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px;margin-bottom:10px">Shipping details</div>{''.join(f'<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px"><span class="muted">{a}</span><b>{b}</b></div>' for a,b in [('Method','Air economy'),('Carrier','Emirates SkyCargo'),('Air waybill','176-1234 5675'),('Weight','2.1 kg, 1 box'),('Deliver to','Nakuru')])}<span class="btn btn-out" style="width:100%;margin-top:14px;height:40px">Copy tracking link</span></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px;margin-bottom:10px">In this parcel</div>{''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:8px 0"><div style="width:48px;height:48px;border:1px solid #E5E7EB;border-radius:8px;background:#fff url({I[k]}) center/contain no-repeat"></div><div style="font-size:13px"><b>{n}</b><div class="muted">{q}</div></div></div>' for k,n,q in [('p-brakepads','Front Brake Pads — Prado 150','Qty 1'),('p-oilfilter','Oil Filter — Hilux / Prado','Qty 2')])}</div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px">Get updates</div><div class="muted" style="font-size:13px;margin:4px 0 12px">We'll message you at every step.</div>{''.join(f'<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;font-size:14px"><span style="display:flex;gap:8px;align-items:center">{ic(i,18,c,2)}{t}</span>{toggle(on)}</div>' for i,c,t,on in [('wa','#1FAF55','WhatsApp',True),('phone','#141414','SMS',True),('mail','#141414','Email',False)])}</div>
<div class="card" style="padding:18px 20px;display:flex;gap:12px;align-items:center"><span>{ic('head',24,'#E1000B')}</span><div style="font-size:13px;flex:1"><b>Problem with this order?</b><div class="muted">Our team replies within working hours.</div></div><span class="btn btn-wa" style="height:36px;padding:0 12px">Chat</span></div>
</div></div></div>
{footer()}'''
    return page('Order tracking – Desktop', body)

# ---------------- BLOG ----------------
POSTS = [('engine-bay','Maintenance','Toyota Prado 150 service parts: the complete list','Every filter, belt and fluid your Prado needs — with OEM numbers and when to change them.','8 min'),
         ('cat-brakes','Brakes','When to replace brake pads on a 4x4 in Kenyan conditions','Rough roads and heavy loads wear pads faster. Here are the signs to watch for.','5 min'),
         ('warehouse','Shipping','How shipping from Dubai to Kenya works (and how long it takes)','Air vs sea, customs, duty and what affects your delivery date.','6 min'),
         ('cat-suspension','Suspension','Upgrading suspension for safari and off-road trips','Shocks, springs and bushes that make a real difference.','7 min'),
         ('cat-lights','Lighting','LED vs halogen headlights: what\'s legal and what\'s worth it','Brightness, lifespan and what to check before you buy.','4 min'),
         ('hero-cars','Buying guide','Ex-UK vs new laptops: what you really get for your money','How we test and grade ex-UK laptops before they go on sale.','6 min')]
def blog_list():
    cats = ''.join(f'<span style="height:38px;padding:0 16px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('Maintenance','background:#fff;border:1px solid #D1D5DB'),('Brakes','background:#fff;border:1px solid #D1D5DB'),('Suspension','background:#fff;border:1px solid #D1D5DB'),('Shipping','background:#fff;border:1px solid #D1D5DB'),('Buying guides','background:#fff;border:1px solid #D1D5DB'),('Laptops &amp; phones','background:#fff;border:1px solid #D1D5DB')])
    f = POSTS[0]
    card = lambda p: f'<div class="card" style="overflow:hidden"><div style="height:190px;background:#141414 url({I[p[0]]}) center/cover"></div><div style="padding:18px"><div style="display:flex;gap:10px;align-items:center;font-size:12px"><span class="badge b-red">{p[1].upper()}</span><span class="muted">{p[4]} read</span></div><div class="h" style="font-weight:800;font-size:19px;line-height:1.25;margin-top:10px">{p[2]}</div><div class="muted" style="font-size:14px;line-height:1.5;margin-top:8px">{p[3]}</div><div style="color:#E1000B;font-weight:700;font-size:14px;margin-top:12px">Read article →</div></div></div>'
    body = f'''{header('')}
<div class="wrap" style="padding-top:28px;padding-bottom:48px">
<div style="display:flex;justify-content:space-between;align-items:flex-end"><div><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#E1000B">BLOG &amp; GUIDES</div><div class="h" style="font-weight:800;font-size:44px;margin-top:6px">4x4 know-how</div><div class="muted" style="font-size:17px;margin-top:4px">Maintenance guides, buying advice and shipping tips from our team.</div></div><div class="input" style="width:320px">{ic('search',16)} Search articles</div></div>
<div style="display:flex;gap:10px;margin-top:22px">{cats}</div>
<div class="card" style="margin-top:22px;display:flex;overflow:hidden"><div style="flex:1.3;min-height:360px;background:#141414 url({I[f[0]]}) center/cover"></div><div style="flex:1;padding:36px 40px;display:flex;flex-direction:column;justify-content:center"><div style="display:flex;gap:10px;align-items:center;font-size:12px"><span class="badge b-black">FEATURED</span><span class="badge b-red">{f[1].upper()}</span><span class="muted">{f[4]} read</span></div><div class="h" style="font-weight:800;font-size:32px;line-height:1.15;margin-top:14px">{f[2]}</div><div class="muted" style="font-size:16px;line-height:1.6;margin-top:12px">{f[3]}</div><div style="display:flex;gap:12px;align-items:center;margin-top:20px"><span style="width:40px;height:40px;border-radius:50%;background:#E1000B;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">4x4</span><div style="font-size:13px"><b>4x4 Parts Connect team</b><div class="muted">18 Dec 2026</div></div></div><span class="btn btn-red" style="align-self:flex-start;margin-top:22px">Read the guide</span></div></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:24px">{''.join(card(p) for p in POSTS[1:])}{card(POSTS[0])}</div>
<div style="margin-top:28px;background:#141414;color:#fff;border-radius:16px;padding:28px 34px;display:flex;justify-content:space-between;align-items:center"><div><div class="h" style="font-weight:800;font-size:24px">Get new guides in your inbox</div><div style="color:#C9CDD3;margin-top:4px">One email a month. No spam.</div></div><div style="display:flex;width:440px"><div style="flex:1;height:48px;background:#fff;border-radius:8px 0 0 8px;display:flex;align-items:center;padding:0 14px;color:#6B7280">Your email</div><span class="btn btn-red" style="height:48px;border-radius:0 8px 8px 0">Subscribe</span></div></div>
</div>
{footer()}'''
    return page('Blog – Desktop', body)

def blog_article():
    toc = ''.join(f'<div style="padding:8px 0 8px 12px;border-left:2px solid {"#E1000B" if i==1 else "#E5E7EB"};font-size:14px;{"font-weight:700" if i==1 else "color:#6B7280"}">{t}</div>' for i,t in enumerate(['Quick answer','Filters','Belts &amp; hoses','Fluids','Service intervals','FAQs']))
    tbl = table(['PART','OEM NUMBER','CHANGE EVERY'],[['Oil filter','90915-YZZD2','10,000 km'],['Air filter','17801-30080','20,000 km'],['Fuel filter','23390-0L070','40,000 km'],['Cabin filter','87139-0N010','20,000 km']])
    pc = f'<div class="card" style="display:flex;gap:16px;align-items:center;padding:14px;margin:22px 0"><div style="width:84px;height:84px;border-radius:8px;border:1px solid #E5E7EB;background:#fff url({I["p-oilfilter"]}) center/contain no-repeat"></div><div style="flex:1"><div class="mk" style="font-size:11px;font-weight:700;color:#6B7280;letter-spacing:.06em">TOYOTA, IN STOCK</div><div style="font-weight:700;margin-top:2px">Oil Filter — Hilux / Prado / Fortuner</div><div class="h" style="font-weight:800;font-size:18px;margin-top:4px">KES 1,450</div></div><span class="btn btn-red">{ic("cart",16,"#fff",2)}Add to cart</span></div>'
    body = f'''{header('')}
<div style="background:#0A0A0A;color:#fff;position:relative;overflow:hidden"><div style="position:absolute;inset:0;background:url({I['engine-bay']}) center/cover;opacity:.35"></div>
<div class="wrap" style="position:relative;padding-top:46px;padding-bottom:46px;max-width:960px"><div style="font-size:14px;color:#C9CDD3">Blog › Maintenance</div><div class="h" style="font-weight:800;font-size:46px;line-height:1.08;margin-top:12px">Toyota Prado 150 service parts: the complete list</div><div style="display:flex;gap:14px;align-items:center;margin-top:20px;font-size:14px;color:#C9CDD3"><span style="width:40px;height:40px;border-radius:50%;background:#E1000B;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">4x4</span><span><b style="color:#fff">4x4 Parts Connect team</b>, 18 Dec 2026, 8 min read</span></div></div></div>
<div class="wrap" style="padding-top:36px;padding-bottom:48px;display:flex;gap:40px">
<div style="width:220px;flex:none"><div style="font-size:12px;font-weight:800;letter-spacing:.1em;color:#6B7280;margin-bottom:10px">ON THIS PAGE</div>{toc}<div style="margin-top:22px;font-size:12px;font-weight:800;letter-spacing:.1em;color:#6B7280">SHARE</div><div style="display:flex;gap:10px;margin-top:10px">{''.join(f'<span style="width:38px;height:38px;border-radius:50%;background:#fff;border:1px solid #E5E7EB;display:flex;align-items:center;justify-content:center">{ic(i,18,c,2)}</span>' for i,c in [('wa','#1FAF55'),('link','#141414'),('mail','#141414')])}</div></div>
<div style="flex:1;max-width:720px;font-size:17px;line-height:1.75;color:#262626">
<div style="background:#FDE8E8;border-left:4px solid #E1000B;border-radius:8px;padding:18px 22px;font-size:16px"><b>Quick answer:</b> a Prado 150 (1KD/1GD diesel) needs an oil filter every 10,000 km, an air filter and cabin filter every 20,000 km, and a fuel filter every 40,000 km. Use the OEM numbers below to get the exact part.</div>
<h2 class="h" style="font-weight:800;font-size:28px;margin:30px 0 8px;color:#141414">Filters</h2>
<p style="margin:0">Dusty roads and long safaris clog filters faster than city driving. On Kenyan roads, check the air filter at every oil change and replace it early if it looks dark.</p>
<div style="margin:22px 0;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB">{tbl}</div>
{pc}
<h2 class="h" style="font-weight:800;font-size:28px;margin:30px 0 8px;color:#141414">Belts &amp; hoses</h2>
<p style="margin:0">Inspect the serpentine belt for cracks every 20,000 km. Replace coolant hoses if they feel soft or swollen — a burst hose far from town ends a trip.</p>
<blockquote style="margin:22px 0;padding:6px 0 6px 20px;border-left:4px solid #141414;font-size:19px;font-style:italic;color:#141414">“Most breakdowns we see on safari vehicles start with a part that was overdue by months.”</blockquote>
<div style="margin-top:34px;padding-top:22px;border-top:1px solid #E5E7EB"><div style="font-weight:800;font-size:15px;margin-bottom:10px">Was this article helpful?</div><div style="display:flex;gap:10px"><span class="btn btn-out" style="height:38px">Yes</span><span class="btn btn-out" style="height:38px">No</span></div></div>
</div></div>
<div class="wrap" style="padding-bottom:48px"><h2 class="sec-t">Parts mentioned in this guide</h2><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px">{''.join(pcard(p,i%2==1) for i,p in enumerate([PRODUCTS[1],PRODUCTS[5],PRODUCTS[0],PRODUCTS[6]]))}</div></div>
{footer()}'''
    return page('Blog article – Desktop', body)

# ---------------- FAQ ----------------
def faq():
    groups = [('Shipping from Dubai','plane'),('Ordering &amp; prices','cart'),('Payments','card'),('Returns &amp; warranty','return'),('Laptops &amp; phones','laptop'),('Account &amp; privacy','lock')]
    side = ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:8px;font-weight:600;{"background:#FDE8E8;color:#E1000B" if i==0 else ""}">{ic(k,20,"#E1000B" if i==0 else "#374151")}{t}</div>' for i,(t,k) in enumerate(groups))
    qa = [('How long does delivery from Dubai take?','Air economy usually arrives in 8–14 working days, air express in 5–8, and sea freight in 4–7 weeks. Items already in our Nairobi stock arrive the same or next day in Nairobi and in 1–3 days elsewhere. Your exact date range is shown at checkout and on your tracking page.',True),
          ('Is the price at checkout final?','Yes. Shipping from Dubai, import duty, VAT and clearing are all included in the checkout total, and nothing more is charged on arrival. Only heavy or special items need a quote: you submit the order, we send the price, and you pay only if you accept it.',False),
          ('Do I pay import duty separately?','No. Estimated duty, VAT and clearing are included in your checkout total.',False),
          ('Can I track my parcel?','Yes — every order has a tracking page with the carrier and air waybill number, and we message you at each step.',False),
          ('Which towns do you deliver to?','All towns in Kenya, by courier. Pickup is free at our Nairobi point.',False)]
    items = ''.join(f'''<div class="card" style="padding:0 22px;{"border:2px solid #141414" if o else ""}"><div style="display:flex;justify-content:space-between;align-items:center;padding:20px 0"><span style="font-weight:700;font-size:17px">{q}</span><span style="width:32px;height:32px;border-radius:50%;background:{"#E1000B" if o else "#F3F4F6"};display:flex;align-items:center;justify-content:center">{ic("minus" if o else "plus",18,"#fff" if o else "#141414",2.2)}</span></div>{f'<div style="padding:0 0 22px;font-size:16px;line-height:1.7;color:#374151">{a}</div>' if o else ''}</div>''' for q,a,o in qa)
    body = f'''{header('')}
<div style="background:#0A0A0A;color:#fff"><div class="wrap" style="padding-top:44px;padding-bottom:44px;text-align:center"><div style="font-size:13px;font-weight:800;letter-spacing:.14em;color:#FF3B3B">HELP CENTRE</div><div class="h" style="font-weight:800;font-size:44px;margin-top:6px">Frequently asked questions</div><div style="display:flex;max-width:560px;margin:22px auto 0;height:52px;border-radius:10px;overflow:hidden"><div style="flex:1;background:#fff;display:flex;align-items:center;gap:10px;padding:0 16px;color:#6B7280">{ic('search',18)}Search questions — e.g. delivery time, M-Pesa, returns</div><span style="background:#E1000B;display:flex;align-items:center;padding:0 22px;font-weight:700">Search</span></div></div></div>
<div class="wrap" style="padding-top:32px;padding-bottom:48px;display:flex;gap:28px">
<div style="width:280px;flex:none"><div class="card" style="padding:12px">{side}</div>
<div style="margin-top:16px;background:#141414;color:#fff;border-radius:14px;padding:22px"><div class="h" style="font-weight:800;font-size:20px">Still need help?</div><div style="color:#C9CDD3;font-size:14px;margin:6px 0 16px">Our team answers on WhatsApp during working hours.</div><span class="btn btn-wa" style="width:100%">{ic('wa',18,'#fff',2)}Chat on WhatsApp</span></div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:12px"><div class="h" style="font-weight:800;font-size:26px;display:flex;gap:10px;align-items:center">{ic('plane',26,'#E1000B')}Shipping from Dubai</div>{items}</div></div>
{footer()}'''
    return page('FAQs – Desktop', body)

# ---------------- LEGAL ----------------
def legal():
    nav = ''.join(f'<div style="padding:11px 14px;border-radius:8px;font-weight:600;{"background:#FDE8E8;color:#E1000B" if i==2 else ""}">{t}</div>' for i,t in enumerate(['Terms &amp; Conditions','Privacy Policy','Cookie Policy','Returns &amp; Refunds','Shipping Policy']))
    ct = table(['COOKIE TYPE','WHY WE USE IT','EXAMPLES','CAN YOU TURN IT OFF?'],[['<b>Strictly necessary</b>','Keeps you signed in, remembers your cart, protects against attacks','Session, cart, security','No'],['<b>Preferences</b>','Remembers your vehicle, country and currency','Saved vehicle, KES','Yes'],['<b>Analytics</b>','Counts visits so we can improve the site','Page views, traffic source','Yes'],['<b>Marketing</b>','Measures our ads on Google and Facebook','Ad clicks','Yes']])
    body = f'''{header('')}
<div class="wrap" style="padding-top:28px;padding-bottom:48px;display:flex;gap:32px">
<div style="width:260px;flex:none"><div style="font-size:12px;font-weight:800;letter-spacing:.1em;color:#6B7280;margin:0 0 10px 14px">LEGAL</div><div class="card" style="padding:10px">{nav}</div></div>
<div class="card" style="flex:1;padding:40px 48px;font-size:16px;line-height:1.75;color:#374151">
<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div class="h" style="font-weight:800;font-size:38px;color:#141414">Cookie Policy</div><div class="muted" style="font-size:14px;margin-top:4px">Version 1.0, Last updated [date], Applies to 4x4partsconnect.co.ke</div></div><span class="btn btn-out" style="height:40px">{ic('cookie',16)}Cookie settings</span></div>
<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:14px 16px;font-size:14px;margin-top:20px;display:flex;gap:10px">{ic('info',20,'#B45309',2)}<span><b>Template text.</b> To be reviewed by a Kenyan data-protection lawyer before publishing.</span></div>
<h2 class="h" style="font-weight:800;font-size:24px;color:#141414;margin:28px 0 6px">1. What cookies are</h2>
<p style="margin:0">Cookies are small files saved by your browser. Some are needed for the shop to work; others help us understand how the site is used. We only use non-essential cookies if you say yes.</p>
<h2 class="h" style="font-weight:800;font-size:24px;color:#141414;margin:28px 0 12px">2. The cookies we use</h2>
<div style="border:1px solid #E5E7EB;border-radius:12px;overflow:hidden">{ct}</div>
<h2 class="h" style="font-weight:800;font-size:24px;color:#141414;margin:28px 0 6px">3. Your choices</h2>
<p style="margin:0">When you first visit you choose <b>Necessary only</b> or <b>Accept all</b> (or pick categories under Customise), and you can change your mind at any time using <b>Cookie settings</b> at the bottom of every page. Choosing Necessary only does not stop you from shopping.</p>
<h2 class="h" style="font-weight:800;font-size:24px;color:#141414;margin:28px 0 6px">4. Contact</h2>
<p style="margin:0">Questions about your data: privacy@4x4partsconnect.co.ke. You can also contact the Office of the Data Protection Commissioner (ODPC).</p>
</div></div>
{footer()}'''
    return page('Legal – Cookie Policy', body)

# ---------------- COOKIE BANNER + PREFERENCES ----------------
def cookie_states():
    hero_short = f'''<div class="wrap" style="padding-top:24px"><div style="position:relative;height:470px;border-radius:18px;overflow:hidden;background:#0A0A0A;color:#fff"><div style="position:absolute;top:0;right:0;bottom:0;width:66%;background:url({I['hero-cars']}) 20% center/cover"></div><div style="position:absolute;inset:0;background:linear-gradient(90deg,#0A0A0A 34%,rgba(10,10,10,.7) 52%,rgba(10,10,10,0) 78%)"></div><div style="position:relative;padding:48px 52px"><div class="h" style="font-weight:800;font-size:60px;line-height:1.02;margin-top:14px">The right part.<br><span style="color:#E1000B">Any terrain.</span></div></div></div></div>'''
    banner = f'''<div style="position:absolute;left:0;right:0;bottom:0;background:#fff;border-top:3px solid #E1000B;box-shadow:0 -12px 32px rgba(0,0,0,.15)"><div class="wrap" style="display:flex;gap:28px;align-items:center;padding-top:22px;padding-bottom:22px"><span style="width:52px;height:52px;flex:none;border-radius:12px;background:#FDE8E8;display:flex;align-items:center;justify-content:center">{ic('cookie',28,'#E1000B')}</span><div style="flex:1"><div style="font-weight:800;font-size:17px">We use cookies</div><div style="font-size:14px;color:#374151;line-height:1.5;margin-top:2px">Necessary cookies keep the shop working. With your permission we also use analytics and marketing cookies to improve the site. You can change this anytime. <u style="color:#E1000B">Cookie Policy</u></div></div><span class="btn btn-out" style="height:46px">Customise</span><span class="btn btn-black" style="height:46px">Necessary only</span><span class="btn btn-red" style="height:46px">Accept all</span></div></div>'''
    b1 = page('Cookie banner – Desktop', f'<div style="position:relative;height:900px;overflow:hidden">{header()}{hero_short}{banner}</div>')
    cat = lambda t, d, on, locked=False: f'<div style="display:flex;gap:16px;align-items:flex-start;padding:16px 0;border-bottom:1px solid #F3F4F6"><div style="flex:1"><div style="font-weight:800;font-size:15px;display:flex;gap:8px;align-items:center">{t}{pill("Always on","gray") if locked else ""}</div><div class="muted" style="font-size:13px;line-height:1.5;margin-top:4px">{d}</div></div>{"" if locked else toggle(on)}</div>'
    modal = f'''<div style="position:absolute;inset:0;background:rgba(10,10,10,.6);display:flex;align-items:center;justify-content:center"><div class="card" style="width:560px;padding:30px;box-shadow:0 24px 60px rgba(0,0,0,.35)">
<div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;gap:12px;align-items:center">{ic('cookie',28,'#E1000B')}<div class="h" style="font-weight:800;font-size:24px">Cookie settings</div></div><span style="font-size:22px;color:#6B7280">×</span></div>
<div class="muted" style="font-size:14px;margin-top:8px;line-height:1.5">Choose which cookies we can use. Your choice is saved for 12 months.</div>
{cat('Strictly necessary','Sign-in, cart and security. The shop cannot work without these.',True,True)}
{cat('Preferences','Remember your vehicle, country and currency.',True)}
{cat('Analytics','Help us see which pages are useful. No names are shown in our reports.',False)}
{cat('Marketing','Measure our adverts on Google and Facebook.',False)}
<div style="display:flex;gap:10px;margin-top:20px"><span class="btn btn-black" style="flex:1;height:46px">Necessary only</span><span class="btn btn-out" style="flex:1;height:46px">Save my choices</span><span class="btn btn-red" style="flex:1;height:46px">Accept all</span></div></div></div>'''
    b2 = page('Cookie settings – Desktop', f'<div style="position:relative;height:900px;overflow:hidden">{header()}{hero_short}{modal}</div>')
    return b1, b2

# ---------------- PRODUCT REVIEWS ----------------
def reviews():
    bars = ''.join(f'<div style="display:flex;gap:10px;align-items:center;font-size:13px"><span style="width:44px">{n} star</span><div style="flex:1;height:8px;border-radius:4px;background:#F3F4F6"><div style="width:{p}%;height:8px;border-radius:4px;background:#F59E0B"></div></div><span class="muted" style="width:28px;text-align:right">{c}</span></div>' for n,p,c in [(5,72,18),(4,20,5),(3,4,1),(2,4,1),(1,0,0)])
    rev = lambda nm, ini, st, t, txt, dt, reply='': f'''<div style="padding:22px 0;border-bottom:1px solid #E5E7EB"><div style="display:flex;justify-content:space-between"><div style="display:flex;gap:12px;align-items:center"><span style="width:42px;height:42px;border-radius:50%;background:#141414;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center">{ini}</span><div><div style="font-weight:700">{nm}</div><div style="font-size:12px;color:#15803D;font-weight:700;display:flex;gap:4px;align-items:center">{ic('check',14,'#15803D',2)}Verified purchase, Prado 150, 2016</div></div></div><span class="muted" style="font-size:13px">{dt}</span></div>
<div style="margin-top:12px">{stars(st)}</div><div style="font-weight:800;margin-top:6px">{t}</div><div style="font-size:15px;line-height:1.6;color:#374151;margin-top:4px">{txt}</div>{f'<div style="margin-top:12px;background:#F9FAFB;border-left:3px solid #E1000B;border-radius:6px;padding:12px 14px;font-size:14px"><b>Reply from 4x4 Parts Connect</b><div class="muted" style="margin-top:2px">{reply}</div></div>' if reply else ''}<div class="muted" style="font-size:13px;margin-top:10px">Helpful? <b style="color:#141414">Yes</b>, <b style="color:#141414">Report</b></div></div>'''
    form = f'''<div class="card" style="padding:24px"><div class="h" style="font-weight:800;font-size:20px">Write a review</div><div class="muted" style="font-size:13px;margin-top:2px">Only customers who bought this product can review it.</div>
<div class="lbl" style="margin-top:16px">Your rating *</div><div>{stars(4,30)}</div>
<div class="lbl" style="margin-top:14px">Title *</div><div class="input" style="color:#141414">Perfect fit, quiet braking</div>
<div class="lbl" style="margin-top:14px">Your review *</div><div class="input" style="height:110px;align-items:flex-start;padding-top:12px;white-space:normal">Tell other buyers how the part fits and performs…</div>
<div style="margin-top:14px;height:80px;border:2px dashed #D1D5DB;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:8px;color:#6B7280;font-size:14px">{ic('image',20)}Add photos (optional)</div>
<span class="btn btn-red" style="width:100%;margin-top:16px;height:48px">Submit review</span><div class="muted" style="font-size:12px;text-align:center;margin-top:8px">Reviews are checked by our team before they appear.</div></div>'''
    body = f'''{header('Brakes')}
<div class="wrap" style="padding-top:24px;padding-bottom:48px">
<div class="muted" style="font-size:14px">Home › Brakes › Front Brake Pads — Land Cruiser Prado 150 › <b style="color:#141414">Reviews</b></div>
<div class="card" style="margin-top:16px;overflow:hidden"><div style="display:flex;gap:32px;padding:0 24px;border-bottom:1px solid #E5E7EB;font-weight:700">{''.join(f'<span style="padding:16px 0;{"color:#E1000B;border-bottom:3px solid #E1000B" if i==3 else "color:#6B7280"}">{t}</span>' for i,t in enumerate(['Description','Specifications','Compatibility','Reviews (25)','Delivery &amp; returns']))}</div>
<div style="padding:28px;display:flex;gap:36px">
<div style="width:300px;flex:none;display:flex;flex-direction:column;gap:18px">
<div style="display:flex;gap:16px;align-items:center"><span class="h" style="font-weight:800;font-size:56px;line-height:1">4.6</span><div>{stars(5,20)}<div class="muted" style="font-size:13px;margin-top:4px">Based on 25 verified reviews</div></div></div>
<div style="display:flex;flex-direction:column;gap:8px">{bars}</div>
<div style="display:flex;flex-wrap:wrap;gap:8px">{''.join(f'<span style="height:30px;padding:0 12px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;font-size:12px;font-weight:600">{t}</span>' for t in ['Fits perfectly (19)','Quiet (11)','Fast delivery (9)'])}</div>
{form}</div>
<div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;gap:8px">{''.join(f'<span style="height:34px;padding:0 14px;border-radius:999px;display:flex;align-items:center;font-size:13px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('With photos','background:#fff;border:1px solid #D1D5DB'),('5 star','background:#fff;border:1px solid #D1D5DB'),('Critical','background:#fff;border:1px solid #D1D5DB')])}</div><div class="input" style="width:170px;color:#141414">Most recent<span class="dd">{ic('down',14)}</span></div></div>
{rev('Wanjiru K.','WK',5,'Exact fit, arrived in 9 days','Ordered for my 2016 Prado diesel. Fitted without any modification and braking is much quieter than the cheap pads I had before.','12 Dec 2026','Thanks Wanjiru — glad they fit perfectly!')}
{rev('Otieno B.','OB',4,'Good quality, shipping took a while','Genuine Toyota box, good pads. Air economy took 12 days to Kisumu, which was within the estimate.','2 Dec 2026')}
{rev('Mwangi Auto Garage','MA',5,'We use these for client Prados','Consistent quality and the chassis-number check means no wrong parts.','28 Nov 2026')}
</div></div></div></div>
{footer()}'''
    return page('Product reviews – Desktop', body)

# ---------------- ADMIN: SHIPPING SETTINGS ----------------
def admin_shipping():
    f = lambda l, v, w='1': f'<div style="flex:{w}"><div class="lbl">{l}</div><div class="input" style="color:#141414">{v}</div></div>'
    methods = [[f'<div style="display:flex;gap:10px;align-items:center">{ic(i,20,"#E1000B")}<b>{n}</b></div>', r, t, l, toggle(on), '<span style="color:#E1000B;font-weight:700">Edit</span>'] for i,n,r,t,l,on in [('plane','Air express','KES [rate] / kg','5–8 working days','Up to 30 kg',True),('plane','Air economy','KES [rate] / kg','8–14 working days','Up to 70 kg',True),('ship','Sea freight','KES [rate] / m³','4–7 weeks','No limit',True),('box','Nairobi stock','Local fee only','Same / next day','—',True)]]
    zones = [[t, f'KES {p}', d] for t,p,d in [('Nairobi','350','Same / next day'),('Mombasa, Kisumu, Nakuru, Eldoret','650','1–2 days'),('Other towns','850','2–3 days'),('Pickup – Nairobi','0','Ready in 2 hours')]]
    duty = [[c, f'{d}%', '16%', '<span style="color:#E1000B;font-weight:700">Edit</span>'] for c,d in [('Brakes &amp; suspension','[x]'),('Engine parts','[x]'),('Lights &amp; electrical','[x]'),('Laptops','[x]'),('Phones','[x]')]]
    content = f'''<div style="display:flex;gap:16px;align-items:flex-start">
<div style="flex:2;display:flex;flex-direction:column;gap:16px">
<div class="card" style="overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:center;padding:16px 20px"><div><div style="font-weight:800;font-size:17px">Shipping methods from Dubai</div><div class="muted" style="font-size:13px">Prices customers see at checkout are calculated from these rates.</div></div><span class="btn btn-out" style="height:38px">{ic('plus',16)}Add method</span></div>{table(['METHOD','RATE','TRANSIT TIME','WEIGHT LIMIT','ACTIVE',''],methods)}</div>
<div class="card" style="overflow:hidden"><div style="padding:16px 20px;font-weight:800;font-size:17px">Import duty by category</div>{table(['CATEGORY','DUTY','VAT',''],duty)}<div class="muted" style="font-size:12px;padding:12px 20px">Included in the final checkout price. Differences at customs are absorbed by the business, not charged to the customer.</div></div>
<div class="card" style="overflow:hidden"><div style="padding:16px 20px;font-weight:800;font-size:17px">Local delivery in Kenya</div>{table(['ZONE','FEE','TIME'],zones)}</div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px">
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:14px">Calculation rules</div><div style="display:flex;flex-direction:column;gap:14px">{f('Volumetric divisor','5000 (L × W × H cm ÷ 5000)')}<div style="display:flex;gap:12px">{f('Clearing fee / order','KES 500')}{f('Handling %','0%')}</div><div style="display:flex;gap:12px">{f('Exchange rate AED → KES','[rate]')}{f('Rate updated','[date]')}</div><div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><span>Lock price for 30 min at checkout</span>{toggle(True)}</div><div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><span>Products without weight → quote required</span>{toggle(True)}</div></div></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:17px;margin-bottom:14px">Delivery estimate times</div><div style="display:flex;flex-direction:column;gap:12px">{f('Dubai packing &amp; dispatch','1–2 working days')}{f('Kenya customs clearing','2–3 working days')}<div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><span>Skip Sundays &amp; public holidays</span>{toggle(True)}</div></div></div>
<div class="card" style="padding:18px 20px;background:#0A0A0A;color:#fff;border-color:#0A0A0A"><div style="display:flex;gap:8px;align-items:center;font-weight:800">{ic('lock',18,'#22C55E',2)}Owner &amp; Manager only</div><div style="font-size:13px;color:#C9CDD3;line-height:1.6;margin-top:6px">Rate changes need a fresh 2FA code and apply to new carts only. Placed orders keep their locked price.</div></div></div></div>'''
    acts = '<span class="btn btn-out" style="height:40px">Preview checkout</span><span class="btn btn-red" style="height:40px">Save changes</span>'
    return page('Admin – Shipping settings', admin_shell('Shipping','Shipping from Dubai','Rates, duty estimates, delivery zones and arrival times.',content,acts))

# ---------------- ADMIN: ADJUST PRICE MODAL ----------------
def admin_adjust():
    ln = lambda a, old, new, edit=False, reason='': f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><span style="flex:1;font-size:14px;font-weight:600">{a}</span><span class="muted" style="width:100px;text-align:right;font-size:14px">{old}</span><div class="input" style="width:140px;height:38px;{"border:2px solid #E1000B;color:#141414;font-weight:700" if edit else "color:#141414;background:#F9FAFB"}">{new}</div></div>'
    modal = f'''<div class="card" style="width:640px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.35)">
<div style="display:flex;justify-content:space-between;align-items:center"><div class="h" style="font-weight:800;font-size:24px">Adjust price &amp; send to customer</div><span style="font-size:22px;color:#6B7280">×</span></div>
<div class="muted" style="font-size:14px;margin-top:4px">Order #4PC-10492, Wanjiru K., Paid KES 11,680 via M-Pesa</div>
<div style="display:flex;gap:12px;margin-top:16px;font-size:12px;font-weight:700;color:#6B7280"><span style="flex:1">CHARGE</span><span style="width:100px;text-align:right">CURRENT</span><span style="width:140px">NEW</span></div>
{ln('Items','KES 6,500','KES 6,500')}{ln('Air economy shipping','KES 2,650','KES 4,290',True)}{ln('Import duty &amp; VAT','KES 1,380','KES 1,380')}{ln('Clearing &amp; delivery','KES 1,150','KES 1,150')}
<div style="color:#E1000B;font-weight:700;font-size:14px;margin-top:10px">+ Add a charge or discount</div>
<div class="lbl" style="margin-top:16px">Reason (shown to the customer) *</div><div class="input" style="height:64px;align-items:flex-start;padding-top:10px;white-space:normal;color:#141414">The parcel weighed 3.4 kg at the Dubai warehouse, not 2.1 kg as estimated, so air shipping costs more.</div>
<div style="display:flex;gap:16px;margin-top:16px">{''.join(f'<div style="flex:1;background:{bg};border-radius:10px;padding:12px 14px"><div class="muted" style="font-size:12px;font-weight:600">{a}</div><div class="h" style="font-weight:800;font-size:20px;{c}">{b}</div></div>' for a,b,bg,c in [('New total','KES 13,320','#F9FAFB',''),('Customer pays extra','KES 1,640','#FDE8E8','color:#E1000B')])}</div>
<div style="display:flex;gap:14px;align-items:center;margin-top:16px;font-size:14px"><span style="font-weight:600">Send via</span>{''.join(f'<span style="display:flex;gap:6px;align-items:center"><span style="width:18px;height:18px;border-radius:4px;background:#E1000B;display:flex;align-items:center;justify-content:center">{TICK}</span>{t}</span>' for t in ['WhatsApp','SMS','Email'])}<span class="muted" style="margin-left:auto">Link valid 48 h</span></div>
<div style="display:flex;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid #E5E7EB"><span class="muted" style="font-size:12px;display:flex;gap:6px;align-items:center;flex:1">{ic('lock',14,'#6B7280',2)}Needs your 2FA code, saved to audit log</span><span class="btn btn-out" style="height:44px">Preview message</span><span class="btn btn-red" style="height:44px">Send for approval</span></div></div>'''
    base = admin_shell('Orders','Order #4PC-10492','Placed 20 Dec 2026, Wanjiru K., Nakuru','<div style="height:760px"></div>','')
    body = f'<div style="position:relative">{base}<div style="position:absolute;inset:0;background:rgba(10,10,10,.55);display:flex;align-items:center;justify-content:center">{modal}</div></div>'
    return page('Admin – Adjust price & send quote', body)

# ---------------- ADMIN: BLOG LIST ----------------
def admin_blog():
    rows = [[f'<div style="display:flex;gap:12px;align-items:center"><div style="width:64px;height:44px;border-radius:6px;background:#141414 url({I[p[0]]}) center/cover"></div><div><b>{p[2]}</b><div class="muted" style="font-size:12px">/blog/{p[2].lower().split(":")[0].replace(" ","-")[:34]}</div></div></div>', p[1], st, au, dt, vw, '<span style="color:#E1000B;font-weight:700">Edit</span>'] for p,st,au,dt,vw in [(POSTS[0],pill('Published','green'),'Admin K.','18 Dec 2026','1,284'),(POSTS[2],pill('Published','green'),'Mary W.','10 Dec 2026','2,031'),(POSTS[1],pill('Scheduled','blue'),'Admin K.','27 Dec, 08:00','—'),(POSTS[5],pill('Draft','gray'),'David N.','Edited 2h ago','—'),(POSTS[4],pill('Draft','gray'),'Mary W.','Edited yesterday','—')]]
    tabs = ''.join(f'<span style="padding:12px 2px;font-weight:700;font-size:14px;{"color:#E1000B;border-bottom:3px solid #E1000B" if i==0 else "color:#6B7280"}">{t}</span>' for i,t in enumerate(['Blog posts (14)','FAQs (32)','Pages (5)','Categories']))
    content = f'''<div class="card" style="overflow:hidden"><div style="display:flex;gap:26px;padding:0 20px;border-bottom:1px solid #E5E7EB">{tabs}</div>
<div style="display:flex;gap:10px;padding:14px 20px;align-items:center">{''.join(f'<span style="height:34px;padding:0 14px;border-radius:999px;display:flex;align-items:center;font-size:13px;font-weight:600;{s}">{t}</span>' for t,s in [('All','background:#141414;color:#fff'),('Published','background:#F3F4F6'),('Scheduled','background:#F3F4F6'),('Drafts','background:#F3F4F6')])}<div class="input" style="margin-left:auto;width:280px">{ic('search',16)} Search posts</div></div>
{table(['POST','CATEGORY','STATUS','AUTHOR','DATE','VIEWS',''],rows)}</div>'''
    acts = f'<span class="btn btn-red" style="height:40px">{ic("plus",16,"#fff",2.2)}New post</span>'
    return page('Admin – Blog posts', admin_shell('Content','Content','Blog posts, FAQs and legal pages.',content,acts))

# ---------------- ADMIN: BLOG EDITOR ----------------
def admin_editor():
    tb = ''.join(f'<span style="width:34px;height:34px;border-radius:6px;display:flex;align-items:center;justify-content:center;{"background:#F3F4F6" if i in (1,) else ""}">{ic(k,18,"#141414",2)}</span>' if k else '<span style="width:1px;height:22px;background:#E5E7EB;margin:0 4px"></span>' for i,k in enumerate(['bold','italic','link',None,'list','quote','table',None,'image','video','tag']))
    toolbar = f'<div style="display:flex;align-items:center;gap:2px;padding:8px 12px;border-bottom:1px solid #E5E7EB;background:#FAFAFA"><span style="height:34px;padding:0 10px;border:1px solid #E5E7EB;border-radius:6px;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;background:#fff">Heading 2<span class="dd">{ic("down",14)}</span></span><span style="width:8px"></span>{tb}<span style="margin-left:auto;font-size:12px" class="muted">Saved, 10:52</span></div>'
    pcard_ins = f'<div style="display:flex;gap:14px;align-items:center;border:2px solid #E1000B;border-radius:10px;padding:12px;margin:18px 0;position:relative"><span class="badge b-red" style="position:absolute;top:-10px;left:12px">PRODUCT CARD</span><div style="width:70px;height:70px;border-radius:8px;border:1px solid #E5E7EB;background:#fff url({I["p-oilfilter"]}) center/contain no-repeat"></div><div style="flex:1"><b>Oil Filter — Hilux / Prado / Fortuner</b><div class="muted" style="font-size:13px">KES 1,450, In stock, updates automatically</div></div></div>'
    editor = f'''<div class="card" style="overflow:hidden">{toolbar}<div style="padding:30px 44px;font-size:16px;line-height:1.75;color:#262626">
<div class="h" style="font-weight:800;font-size:34px;line-height:1.15;color:#141414">Toyota Prado 150 service parts: the complete list</div>
<div style="height:180px;border-radius:12px;margin:18px 0;background:#141414 url({I['engine-bay']}) center/cover;position:relative"><span style="position:absolute;bottom:10px;right:10px;background:#fff;border-radius:6px;padding:4px 10px;font-size:12px;font-weight:600">Featured image, Replace</span></div>
<div style="background:#FDE8E8;border-left:4px solid #E1000B;border-radius:8px;padding:14px 18px"><b>Quick answer:</b> a Prado 150 needs an oil filter every 10,000 km, an air filter and cabin filter every 20,000 km…</div>
<div class="h" style="font-weight:800;font-size:24px;margin:22px 0 6px;color:#141414;background:#FFFBEB;outline:2px solid #FDE68A;border-radius:4px;padding:0 4px">Filters<span style="display:inline-block;width:2px;height:26px;background:#E1000B;vertical-align:middle;margin-left:2px"></span></div>
<p style="margin:0">Dusty roads and long safaris clog filters faster than city driving. On Kenyan roads, check the <b>air filter</b> at every oil change and <u style="color:#E1000B">replace it early</u> if it looks dark.</p>
{pcard_ins}
<div style="display:flex;gap:10px;align-items:center;color:#9CA3AF;font-size:14px;margin-top:10px"><span style="width:28px;height:28px;border-radius:50%;border:1.5px solid #D1D5DB;display:flex;align-items:center;justify-content:center">{ic('plus',16,'#9CA3AF',2)}</span>Type “/” to add a heading, table, image, product or FAQ block</div>
</div></div>'''
    f = lambda l, v: f'<div><div class="lbl">{l}</div><div class="input" style="color:#141414">{v}</div></div>'
    side = f'''<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px;margin-bottom:12px">Publish</div><div style="display:flex;flex-direction:column;gap:12px">{f('Status','Draft')}<div><div class="lbl">Publish on</div><div class="input" style="color:#141414">{ic('calendar',16)} 27 Dec 2026, 08:00</div></div><div style="display:flex;gap:8px"><span class="btn btn-out" style="flex:1;height:40px">Preview</span><span class="btn btn-red" style="flex:1;height:40px">Schedule</span></div></div></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px;margin-bottom:12px">Google preview (SEO)</div><div style="border:1px solid #E5E7EB;border-radius:10px;padding:12px"><div style="color:#1A0DAB;font-size:15px">Prado 150 Service Parts List (OEM Numbers) | 4x4 Parts Connect</div><div style="color:#15803D;font-size:12px">4x4partsconnect.co.ke › blog › prado-150-service-parts</div><div style="font-size:12px;color:#4B5563;margin-top:3px">Every filter, belt and fluid your Prado 150 needs, with OEM numbers and change intervals…</div></div>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">{f('SEO title (62/60)','Prado 150 Service Parts List (OEM Numbers)…')}{f('URL','prado-150-service-parts')}</div>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:12px;font-size:13px">{''.join(f'<div style="display:flex;gap:8px;align-items:center">{ic("check" if ok else "info",16,"#15803D" if ok else "#B45309",2)}{t}</div>' for ok,t in [(True,'Quick answer at the top'),(True,'Focus keyword in title and first paragraph'),(True,'3 internal product links'),(False,'SEO title is 2 characters too long')])}</div></div>
<div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px;margin-bottom:12px">Organise</div><div style="display:flex;flex-direction:column;gap:10px">{f('Category','Maintenance')}<div><div class="lbl">Tags</div><div style="display:flex;flex-wrap:wrap;gap:6px">{''.join(f'<span style="height:28px;padding:0 10px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;font-size:12px;font-weight:600">{t} ×</span>' for t in ['Prado 150','Filters','Service'])}</div></div>{f('Linked vehicle','Toyota Land Cruiser Prado 150')}</div></div>'''
    content = f'<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:1">{editor}</div><div style="width:330px;flex:none;display:flex;flex-direction:column;gap:16px">{side}</div></div>'
    acts = '<span class="btn btn-out" style="height:40px">← All posts</span><span class="btn btn-out" style="height:40px">Version history</span>'
    return page('Admin – Blog editor', admin_shell('Content','Edit post','Rich-text editor, autosaves every few seconds.',content,acts))

# ---------------- ADMIN: FAQs ----------------
def admin_faqs():
    grp = lambda t, qs: f'<div class="card" style="overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:#F9FAFB;border-bottom:1px solid #E5E7EB"><b>{t}</b><span style="color:#E1000B;font-weight:700;font-size:13px">+ Add question</span></div>' + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:14px 18px;border-bottom:1px solid #F3F4F6">{ic("drag",18,"#9CA3AF")}<span style="flex:1;font-weight:600;font-size:14px">{q}</span><span class="muted" style="font-size:12px">{v} views</span>{toggle(on)}<span style="color:#E1000B;font-weight:700;font-size:13px">Edit</span></div>' for q,v,on in qs) + '</div>'
    content = f'''<div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:2;display:flex;flex-direction:column;gap:16px">
{grp('Shipping from Dubai',[('How long does delivery from Dubai take?','2,412',True),('Is the price at checkout final?','1,108',True),('Do I pay import duty separately?','944',True),('Can I track my parcel?','610',True)])}
{grp('Payments',[('How do I pay with M-Pesa?','1,876',True),('Is it safe to pay by card?','402',True),('Do you accept Airtel Money?','122',False)])}
{grp('Laptops &amp; phones',[('What does ex-UK mean?','1,021',True),('What warranty do devices have?','688',True)])}</div>
<div style="flex:1;display:flex;flex-direction:column;gap:16px"><div class="card" style="padding:20px"><div style="font-weight:800;font-size:16px">Unanswered searches</div><div class="muted" style="font-size:13px;margin:4px 0 10px">What visitors searched for in the help centre but didn't find.</div>{''.join(f'<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F3F4F6;font-size:14px"><span>“{q}”</span><b>{n}</b></div>' for q,n in [('installation service','18'),('Uganda delivery','11'),('lipa later','7')])}<span class="btn btn-out" style="width:100%;margin-top:12px;height:38px">Turn into FAQ</span></div>
<div class="card" style="padding:18px 20px;display:flex;gap:10px;align-items:flex-start">{ic('info',20,'#141414',2)}<div style="font-size:13px;line-height:1.5" class="muted">Published FAQs are added to Google as FAQ results automatically.</div></div></div></div>'''
    tabs_act = '<span class="btn btn-red" style="height:40px">+ New group</span>'
    return page('Admin – FAQs', admin_shell('Content','FAQs','Drag to reorder. Switch off to hide from the site.',content,tabs_act))

# ---------------- ADMIN: REVIEWS ----------------
def admin_reviews():
    card = lambda nm, ini, prod, img, st, t, txt, flag='': f'''<div class="card" style="padding:20px;display:flex;gap:18px">{f'<div style="width:64px;height:64px;flex:none;border-radius:8px;border:1px solid #E5E7EB;background:#F7F7F8;display:flex;align-items:center;justify-content:center">{device("phone","#1F2937","#E1000B","#0A0A0A",52)}</div>' if img=='dev' else f'<div style="width:64px;height:64px;flex:none;border-radius:8px;border:1px solid #E5E7EB;background:#fff url({I[img]}) center/contain no-repeat"></div>'}<div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;gap:10px;align-items:center"><b>{nm}</b>{pill('Verified purchase','green')}{flag}</div><span class="muted" style="font-size:12px">{prod}</span></div><div style="margin-top:8px">{stars(st)}</div><div style="font-weight:800;margin-top:4px">{t}</div><div style="font-size:14px;line-height:1.55;color:#374151;margin-top:4px">{txt}</div>
<div style="display:flex;gap:8px;margin-top:14px"><span class="btn" style="height:36px;background:#15803D;color:#fff">{ic('check',16,'#fff',2)}Approve</span><span class="btn btn-out" style="height:36px">Reply publicly</span><span class="btn btn-out" style="height:36px;color:#B00009;border-color:#B00009">Reject…</span></div></div></div>'''
    tabs = ''.join(f'<span style="height:36px;padding:0 14px;border-radius:999px;display:flex;align-items:center;font-size:14px;font-weight:600;{s}">{t}</span>' for t,s in [('Pending (4)','background:#141414;color:#fff'),('Approved (212)','background:#fff;border:1px solid #D1D5DB'),('Rejected (9)','background:#fff;border:1px solid #D1D5DB'),('Reported (1)','background:#FDE8E8;color:#B00009')])
    content = f'''<div style="display:flex;gap:16px">{kpi('Average rating','4.6 / 5','▲ 0.1 this month',True,'star')}{kpi('Reviews this month','38','▲ 12',True,'chat')}{kpi('Awaiting approval','4','Oldest: 2 days',False,'refresh')}{kpi('Reply rate','81%','Reply to low ratings first',True,'return')}</div>
<div style="display:flex;gap:10px;margin:18px 0">{tabs}</div>
<div style="display:flex;flex-direction:column;gap:12px">
{card('Otieno B.','OB','Front Brake Pads — Prado 150','p-brakepads',4,'Good quality, shipping took a while','Genuine Toyota box, good pads. Air economy took 12 days to Kisumu, which was within the estimate.')}
{card('Achieng P.','AP','Samsung Galaxy A55 5G','dev',5,'Phone arrived sealed','Brand new and sealed, delivered the next day in Nairobi. Paid with M-Pesa, very easy.')}
{card('Kiprono D.','KD','Shock Absorbers — Navara D40','p-shocks',2,'Payment failed twice','The product looks good but M-Pesa failed twice before it worked.',pill('Low rating','red'))}</div>'''
    return page('Admin – Reviews', admin_shell('Reviews','Reviews','Only verified buyers can review. Nothing goes live without approval.',content,''))

# ---------------- ADMIN: ANALYTICS ----------------
def admin_analytics():
    vals = [310,342,298,365,402,388,420,455,431,470,512,498,540,566,520,588,610,597,642,668,631,690,712,705,740,768,731,790,812,845]
    mx = max(vals); W, H = 640, 180
    pts = ' '.join(f'{i*W/(len(vals)-1):.1f},{H - v/mx*H*0.9:.1f}' for i,v in enumerate(vals))
    chart = f'<svg width="100%" viewBox="0 0 {W} {H+24}"><polyline points="{pts}" fill="none" stroke="#E1000B" stroke-width="3"/><polygon points="0,{H} {pts} {W},{H}" fill="#E1000B" opacity=".08"/>{"".join(f"<line x1=0 x2={W} y1={y} y2={y} stroke=#F3F4F6 />" for y in (45,90,135,180))}<text x="0" y="{H+20}" font-size="11" fill="#6B7280">21 Nov</text><text x="{W}" y="{H+20}" font-size="11" fill="#6B7280" text-anchor="end">20 Dec</text></svg>'
    funnel = [('Visits','24,810',100),('Viewed a product','11,240',45),('Added to cart','2,130',8.6),('Started checkout','1,140',4.6),('Paid','612',2.5)]
    fun = ''.join(f'<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><span style="font-weight:600">{a}</span><span><b>{b}</b> <span class="muted"> {p}%</span></span></div><div style="height:22px;background:#F3F4F6;border-radius:4px;margin-top:6px"><div style="width:{max(p,2)}%;height:22px;border-radius:4px;background:{"#E1000B" if i==4 else "#141414"}"></div></div></div>' for i,(a,b,p) in enumerate(funnel))
    src = [('Google search','46%'),('WhatsApp links','21%'),('Direct','14%'),('Facebook &amp; Instagram','11%'),('TikTok','5%'),('AI assistants (ChatGPT etc.)','3%')]
    pages = [['/brakes/prado-150-front-brake-pads','3,412','6.1%'],['/blog/prado-150-service-parts','2,880','2.4%'],['/laptops-phones','2,231','3.8%'],['/faq','1,902','—'],['/vehicles/toyota-hilux','1,644','4.2%']]
    searches = [['prado brake pads','412'],['hilux oil filter','288'],['elitebook','201'],['navara shocks','176'],['iphone 13','150']]
    content = f'''<div style="display:flex;gap:16px">{kpi('Visitors (30 days)','24,810','▲ 18% vs last month',True,'users')}{kpi('Conversion rate','2.5%','▲ 0.3 pts',True,'chart')}{kpi('Average order','KES 15,240','▲ 6%',True,'card')}{kpi('Accept analytics cookies','64%','Stats count consenting visitors only',True,'cookie')}</div>
<div style="display:flex;gap:16px;margin-top:16px">
<div class="card" style="flex:2;padding:20px"><div style="display:flex;justify-content:space-between"><div><div style="font-weight:800;font-size:17px">Visitors per day</div><div class="muted" style="font-size:13px">Last 30 days</div></div><div class="input" style="width:150px;color:#141414;height:36px">Last 30 days<span class="dd">{ic('down',14)}</span></div></div><div style="margin-top:14px">{chart}</div></div>
<div class="card" style="flex:1;padding:20px"><div style="font-weight:800;font-size:17px">Where visitors come from</div>{''.join(f'<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F3F4F6;font-size:14px"><span>{a}</span><b>{b}</b></div>' for a,b in src)}</div></div>
<div style="display:flex;gap:16px;margin-top:16px">
<div class="card" style="flex:1;padding:20px"><div style="font-weight:800;font-size:17px">Checkout funnel</div><div class="muted" style="font-size:13px">Where shoppers drop off</div>{fun}</div>
<div class="card" style="flex:1;overflow:hidden"><div style="padding:16px 20px;font-weight:800;font-size:17px">Top pages</div>{table(['PAGE','VISITS','CONVERSION'],[[f'<span style="font-size:13px">{a}</span>',b,c] for a,b,c in pages])}</div>
<div class="card" style="width:280px;flex:none;overflow:hidden"><div style="padding:16px 20px;font-weight:800;font-size:17px">Site searches</div>{table(['SEARCH','TIMES'],searches)}</div></div>'''
    acts = f'<span class="btn btn-out" style="height:40px">{ic("download",16)}Export</span>'
    return page('Admin – Analytics', admin_shell('Analytics','Analytics','Visitors, traffic sources and sales — privacy-friendly.',content,acts))


def approve_mobile():
    row = lambda a, b, note='': f'<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F3F4F6;font-size:14px"><span><span class="muted">{a}</span>{f"<div style=font-size:11px;color:#9CA3AF>{note}</div>" if note else ""}</span><b>{b}</b></div>'
    inner = f"""<div style="padding:14px 20px;display:flex;justify-content:center;border-bottom:1px solid #E5E7EB"><img src="{LOGO}" style="height:40px"></div>
<div style="padding:20px;display:flex;flex-direction:column;gap:16px">

<div><div class="h" style="font-weight:800;font-size:26px;line-height:1.15">Quote for your request</div><div class="muted" style="font-size:14px;margin-top:6px">Request #Q-2041, Hi Wanjiru</div></div>
<div class="card" style="padding:12px;display:flex;gap:12px;align-items:center"><div style="width:60px;height:60px;border-radius:8px;border:1px solid #E5E7EB;background:#fff url({I['cat-engine']}) center/cover"></div><div style="font-size:14px"><b>Engine — 1KD-FTV, used, tested</b><div class="muted">For Prado 150, 2016, sea freight</div></div></div>
<div>{row('Engine (tested, 90-day warranty)','KES 385,000')}{row('Sea freight from Dubai','KES 28,000','Crated, 210 kg')}{row('Import duty, VAT &amp; clearing','KES 96,500','Included — nothing more on arrival')}{row('Delivery to Nakuru','KES 4,500')}
<div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:800;font-size:18px"><span>Total</span><span>KES 514,000</span></div>
<div style="display:flex;gap:8px;align-items:center;font-size:13px;color:#15803D;font-weight:700">{ic('calendar',16,'#15803D',2)}Estimated arrival: 2 – 16 Feb 2027</div></div>
<span class="btn btn-red" style="height:52px;font-size:16px">Pay KES 514,000</span>
<div style="display:flex;justify-content:center;gap:10px;font-size:12px;align-items:center" class="muted">{ic('lock',14,'#15803D',2)}M-Pesa or card, secured by Paystack</div>
<span class="btn btn-out" style="height:48px">Decline quote</span>
<div class="muted" style="font-size:12px;text-align:center;line-height:1.5">Nothing has been charged. This quote is valid until 24 Dec at 18:00. Refunds after payment follow our Returns &amp; Refunds terms.</div>
<div style="text-align:center;font-size:14px"><b style="color:#1FAF55;display:inline-flex;gap:6px;align-items:center">{ic('wa',16,'#1FAF55',2)}Questions? Chat with us</b></div></div>"""
    return page('Pay your quote – Mobile', f'<div style="min-height:844px;background:#fff">{inner}</div>', 390)

def admin_adjust():
    ln = lambda a, v, note='': f'<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #F3F4F6"><span style="flex:1;font-size:14px;font-weight:600">{a}{f"<div class=muted style=font-size:12px;font-weight:400>{note}</div>" if note else ""}</span><div class="input" style="width:160px;height:38px;border:2px solid #E1000B;color:#141414;font-weight:700">{v}</div></div>'
    modal = f"""<div class="card" style="width:640px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.35)">
<div style="display:flex;justify-content:space-between;align-items:center"><div class="h" style="font-weight:800;font-size:24px">Send quote to customer</div><span style="font-size:22px;color:#6B7280">×</span></div>
<div class="muted" style="font-size:14px;margin-top:4px">Request #Q-2041, Wanjiru K., Engine 1KD-FTV for Prado 150, not paid</div>
<div style="display:flex;gap:12px;margin-top:16px;font-size:12px;font-weight:700;color:#6B7280"><span style="flex:1">LINE</span><span style="width:160px">PRICE (KES)</span></div>
{ln('Engine 1KD-FTV (used, tested)','385,000','Cost KES 312,000, margin 19%')}{ln('Shipping method','Sea freight')}{ln('Sea freight from Dubai','28,000','Crated, 210 kg, auto from rates')}{ln('Duty, VAT &amp; clearing','96,500','Auto from duty rules')}{ln('Delivery to Nakuru','4,500')}
<div style="display:flex;gap:16px;margin-top:16px">{''.join(f'<div style="flex:1;background:{bg};border-radius:10px;padding:12px 14px"><div class="muted" style="font-size:12px;font-weight:600">{a}</div><div class="h" style="font-weight:800;font-size:20px;{c}">{b}</div></div>' for a,b,bg,c in [('Quote total','KES 514,000','#F9FAFB',''),('Arrival estimate','2 – 16 Feb','#F0FDF4','color:#15803D')])}</div>
<div style="display:flex;gap:14px;align-items:center;margin-top:16px;font-size:14px"><span style="font-weight:600">Send via</span>{''.join(f'<span style="display:flex;gap:6px;align-items:center"><span style="width:18px;height:18px;border-radius:4px;background:#E1000B;display:flex;align-items:center;justify-content:center">{TICK}</span>{t}</span>' for t in ['SMS','Email'])}<span class="muted" style="margin-left:auto">Valid 48 h, paid via Paystack</span></div>
<div style="display:flex;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid #E5E7EB"><span class="muted" style="font-size:12px;display:flex;gap:6px;align-items:center;flex:1">{ic('lock',14,'#6B7280',2)}Quotes only, paid orders can't be re-priced</span><span class="btn btn-out" style="height:44px">Preview message</span><span class="btn btn-red" style="height:44px">Send quote</span></div></div>"""
    base = admin_shell('Orders','Quote request #Q-2041','Received 20 Dec 2026, Wanjiru K., Nakuru','<div style="height:760px"></div>','')
    body = f'<div style="position:relative">{base}<div style="position:absolute;inset:0;background:rgba(10,10,10,.55);display:flex;align-items:center;justify-content:center">{modal}</div></div>'
    return page('Admin – Send quote', body)

c1, c2 = cookie_states()
out3 = {
 '12-checkout-shipping-desktop': checkout_shipping(),
 '13-pay-quote-mobile': approve_mobile(),
 '14-order-tracking-desktop': tracking(),
 '15-blog-desktop': blog_list(),
 '16-blog-article-desktop': blog_article(),
 '17-faqs-desktop': faq(),
 '18-legal-cookie-policy-desktop': legal(),
 '19-cookie-banner-desktop': c1,
 '20-cookie-settings-desktop': c2,
 '21-product-reviews-desktop': reviews(),
 'A9-admin-shipping-settings': admin_shipping(),
 'A10-admin-send-quote': admin_adjust(),
 'A11-admin-blog-posts': admin_blog(),
 'A12-admin-blog-editor': admin_editor(),
 'A13-admin-faqs': admin_faqs(),
 'A14-admin-reviews': admin_reviews(),
 'A15-admin-analytics': admin_analytics(),
}
for k, v in out3.items():
    open(D + 'html/' + k + '.html', 'w').write(v)
    print(k, len(v) // 1024, 'KB')
