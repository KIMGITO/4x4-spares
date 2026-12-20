4x4 Parts Connect – design source kit

Regenerates the approved screen PNGs in design/screens/ from Python templates.
  cd design/source-kit/fg && python3 build.py && python3 build2.py && python3 build3.py   # writes fg/html/*.html
  cd .. && node shot.cjs                                                                  # writes ../screens/*.png
shot.cjs needs playwright-core (npm i -D playwright-core) and Google Chrome (or set CHROME=/path).

Change log
- 20 Dec 2026: Paystack, quotes only, sign-in order, cookie choices.
- 20 Dec 2026: Paths made relative. Red band: Request a part is primary, WhatsApp for questions only.
  Footer: removed "Become a partner", added "Cookie settings". Request a part: WhatsApp card is for questions.
  Checkout: exchange rate locked for the order while paying; heavy-item card uses truck icon, not WhatsApp.
  Request a part step 3: pay on the website by M-Pesa or card.
- 20 Dec 2026: Real payment logos (design/logo/payments) via paylogo()/paylogos() helpers; Airtel Money toggle removed from admin Payments.
