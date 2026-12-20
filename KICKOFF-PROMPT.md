Paste this as your first message to Claude Code, after putting the files in place (see the checklist at the bottom).

---

You're building the **4x4 Parts Connect** website and admin dashboard from approved designs.

Read these first, in order:
1. `CLAUDE.md` — project rules, business rules, design tokens, the "no AI look" rules, and the required checks.
2. `docs/flows.md` — system flows, business rules, security checklist and the test plan with test IDs.
3. `design/screens/` — 38 approved screen designs (PNG). File names start with the screen number: 0–21 are the public site and customer account, A0–A15 are the admin.

Then, before writing any code:
1. Summarise the project back to me in 10 lines or fewer.
2. Confirm or suggest changes to the stack in CLAUDE.md section 6, and list the accounts and API keys you'll need from me (Paystack, Google OAuth, SMS provider, hosting, database, storage).
3. Propose a build plan in phases with the screens and test IDs in each. Suggested order:
   - Phase 1: Project setup, design tokens, layout (header, footer, admin shell), database schema.
   - Phase 2: Catalogue: products, vehicles and fitment, search, shop pages, laptops & phones, product page.
   - Phase 3: Customer accounts: Google, email, phone sign-in; My account; My garage.
   - Phase 4: Cart, Dubai shipping calculation, checkout, Paystack (M-Pesa + card), quotes, order tracking.
   - Phase 5: Admin: secure sign-in with 2FA, roles, orders, products, shipping settings, payments, messages.
   - Phase 6: Content: blog with rich-text editor, FAQs, legal pages, reviews and moderation.
   - Phase 7: Cookies and consent, analytics, SEO hardening, security review, full test plan run.
4. Create `docs/screens.md`, `docs/test-results.md`, `docs/seo-report.md`, `docs/decisions.md` and `CHANGELOG.md` as described in CLAUDE.md section 10.

Wait for my approval of the plan before starting Phase 1.

For every task after that, follow CLAUDE.md section 7 exactly: build, test, SEO check on every public page, security check where relevant, **update all docs**, commit, then report back. Don't mark anything finished until the docs are updated.

Hard rules (repeat of CLAUDE.md, for emphasis):
- Paystack only, M-Pesa and card. No WhatsApp ordering.
- Checkout price is final; only quote requests are priced later; paid orders are never re-priced.
- Sign-in order: Google, email, phone.
- Cookie banner: Customise, Necessary only, Accept all.
- No middle-dot separators, no dotted status pills, no pulses, sparkles, glows, carousel dots or AI-style copy.
- Never invent prices, rates or legal text. Use admin settings and sample data marked SAMPLE.
- If anything is unclear, ask me.

---

## Checklist before you start Claude Code

Put these in the project folder:

```
4x4-parts-connect/
├── CLAUDE.md                      ← this kit's CLAUDE.md
├── docs/
│   └── flows.md                   ← export the flow document as Markdown
└── design/
    ├── screens/                   ← the 38 PNG screens from 4x4-Parts-Connect-screens.zip
    └── logo/                      ← your logo (colour + white versions)
```

To get `docs/flows.md`: open the flow document, use its export or download option, choose Markdown, and save it as `docs/flows.md`.
