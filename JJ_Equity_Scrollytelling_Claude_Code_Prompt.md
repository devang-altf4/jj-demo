# Build brief: J&J Equity Group scrollytelling website

You are building the marketing and lead-generation website for **J&J Equity Group** (jandjequitygroup.com). Work as a senior creative front-end engineer: motion should feel premium, slow and deliberate, and every animation has to explain the business, not decorate it.

## 0. Before you write code

1. Inspect this repo. If a framework already exists, use it. If the repo is empty, scaffold **Next.js (App Router) + TypeScript + Tailwind CSS** and tell me before you install anything else.
2. Install `gsap` and `lenis`. All GSAP plugins, including ScrollTrigger, DrawSVG, MorphSVG, MotionPath, SplitText and ScrollSmoother, ship free in the `gsap` package. Register them in a single client-side `lib/gsap.ts`.
3. Write a short plan (files, components, build order) and then start with **Concept 4**, which is the priority (see section 3).

## 1. The client

J&J Equity Group is a private equity buyout firm, **not** a Wall Street stock fund. It has two businesses:

- **Structured settlements:** it buys a person's future periodic payments (often 10–20 years of monthly payouts) for one lump sum. Each transfer needs court approval.
- **Real estate acquisitions:** it buys residential and commercial property directly with its own capital.

It also does some **direct equity / special situations** deals.

**Site pages (6):** Home, About/Team, Services, Portfolio/Case Studies, Careers, Contact.
**Primary goal:** high-intent leads to "Request a Quote" / "Contact Us".
**Tone:** high-trust, established and institutional, like Blackstone, Brookfield or KKR. Premium, elegant, professional.

## 2. Design system (shared by every concept)

### Colour tokens
```css
--navy: #0B192C;      /* primary dark */
--slate: #121619;     /* secondary dark */
--gold: #C5A059;      /* champagne gold: capital, CTAs, active states only */
--ivory: #F8F7F4;     /* light surface */
--stone: #EFECE6;     /* warm secondary light */
--bronze: #8A6A32;    /* third data colour */
```
Use roughly 70% navy/slate, 25% ivory and 5% gold. Gold means money and action. Never use gold for body text on ivory (it fails WCAG AA), only for rules, icons and large display text there.

### Type
- Headings: **Cormorant Garamond** 300–500, 56–96px on desktop, tracking −1% (`next/font/google`).
- Data and UI: **Plus Jakarta Sans** (or Inter) 500–600 with `font-variant-numeric: tabular-nums` on every figure.
- Eyebrows: sans, 12px, uppercase, tracking 0.18em, gold.

### Motion tokens
| Token | Value | Use |
|---|---|---|
| ease-vault | `power3.inOut` | pins, segment growth, convergence |
| ease-reveal | `expo.out` | headline and card reveals |
| scrub | `1` (desktop), `true` (touch) | pinned timelines |
| reveal distance | 24–40px Y, never more | restraint reads as confidence |
| counters | 1.2–1.8s, `power2.out` | every financial figure |

### Engineering rules (apply to everything)
1. Only animate `transform`, `opacity`, `clip-path` and SVG `stroke-dashoffset`. Never animate layout properties or `filter`. For glows, fade the opacity of a pre-blurred duplicate.
2. One pinned container per section, with `anticipatePin: 1`.
3. Use `gsap.matchMedia()` with three breakpoints: `(min-width:1200px)`, `(min-width:768px) and (max-width:1199px)`, `(max-width:767px)`. Mobile gets **its own timelines**, not scaled-down desktop ones.
4. `prefers-reduced-motion: reduce`: no scrub and no pin. Render the final state and fade sections in with opacity only.
5. Lenis smooth scroll (lerp 0.08–0.1) on desktop only, turned off on touch. Don't combine it with ScrollSmoother.
6. Server-render every headline, figure and CTA as real HTML/SVG, so the story still reads without JavaScript and is indexable.
7. Kill and clean up every ScrollTrigger on unmount (`gsap.context()` / `useGSAP`).
8. Performance budget: LCP under 2.5s on 4G mobile. Pinned sections must hold 60fps on a mid-range laptop and at least 50fps on a mid-range Android (check with 4× CPU throttling).
9. Every pinned story ends on a CTA that stays clickable.
10. All numbers in `[brackets]` are **placeholders**. Keep them in one `content/figures.ts` file so the client can fill them in. Never invent real-looking statistics.

### Suggested structure
```
app/(site)/page.tsx                 Home: Concept 4 hero → Concept 1 ring → Concept 2 teaser
app/(site)/about/page.tsx           Concept 3
app/(site)/services/page.tsx        Concept 1 + Concept 2 (full) + calculator
app/(site)/portfolio/page.tsx       Concept 5
app/(site)/careers/page.tsx         Concept 3, lightweight
app/(site)/contact/page.tsx         static, fast, form + tap-to-call
components/scrolly/SplitHero.tsx    Concept 4
components/scrolly/AllocationRing.tsx
components/scrolly/LiquidityTimeline.tsx
components/scrolly/LedgerSection.tsx
components/scrolly/BlueprintDeal.tsx
components/ui/*                     Button, Eyebrow, Counter, StickyCTA
lib/gsap.ts, lib/useReducedMotion.ts, content/*.ts
```

---

## 3. ★ PRIORITY: Concept 4, the Dual-Track Split Screen (Home hero)

**This is the client's favourite. Build it first, make it polished, and make it the signature of the site.**

**Placement:** Home hero, the first scroll experience. It also routes visitors by audience. **Length:** pinned for 350vh.

### Core idea
J&J serves two very different visitors: a settlement holder who needs cash and a property owner who needs a buyer. The hero splits 50/50 down the middle. **Real Estate** is on the left (deep navy, ivory text) and **Settlements** is on the right (alabaster/ivory, navy text, gold accents). The halves scroll in **opposite directions**, like two engines of one firm. Then the visitor **chooses a track**, and the site personalises around that choice. If they keep scrolling instead, the halves open like doors to reveal the Concept 1 portfolio ring: two tracks, one portfolio.

### Storyboard
| Scroll | What happens |
|---|---|
| 0% | Hero locks. A 1px vertical gold seam draws top to bottom at the exact centre over 1.2s on load. Left: architectural photo at 30% opacity on navy with "Real Estate Acquisitions" in ivory serif. Right: alabaster with a subtle gold texture and "Structured Settlements" in navy serif. The J&J monogram sits on the seam in a small gold-bordered circle (top). Centred line: "Two paths. One standard of excellence." |
| 25% | **Counter-scroll.** The left track moves up and the right track moves down (`yPercent` ±33.33 each, inside its own `overflow:hidden` half). Proof points appear: left "We close in as little as [X] days." / right "Turn [X] years of payments into one lump sum." The monogram rotates 90°, like a dial. |
| 50% | Second panel pair. Left: 3-step acquisition (Submit property → Offer in [48] hours → Close). Right: 3-step settlement (Free quote → Court approval → Funds). The step numbers on both sides line up at **the same height**. |
| 75% | **The choice.** Two large CTAs: "I'm selling property →" (gold button, left) and "I have a settlement →" (navy button, right). On desktop hover the hovered side widens to 58% and the other dims to 60% brightness. The seam bends slightly toward the dimmed side (SVG path morph). |
| 100% | **Clicked:** the chosen side expands to 100% across 0.9s (`clip-path: inset(0 0 0 0)`, `power4.inOut`), the seam slides off-screen, and the visitor lands on that track's lead form with "I'm interested in" pre-filled. **Kept scrolling:** the halves slide apart like doors (left `xPercent:-100`, right `xPercent:100`), revealing the Concept 1 ring behind them. |

### Implementation
```ts
const tl = gsap.timeline({ scrollTrigger: {
  id: 'split', trigger: '.split', start: 'top top', end: '+=350%',
  pin: true, scrub: 1, anticipatePin: 1,
  snap: { snapTo: 'labels', duration: { min: .3, max: .8 } } }});

tl.addLabel('intro')
  .to('.split__L .track', { yPercent: -33.33, ease: 'none' })
  .to('.split__R .track', { yPercent:  33.33, ease: 'none' }, '<')   // R track starts at yPercent:-66.66
  .to('.seam__mono', { rotation: 90 }, '<')
  .addLabel('proof')
  .to('.split__L .track', { yPercent: -66.66 })
  .to('.split__R .track', { yPercent: 0 }, '<')
  .addLabel('process')
  .from('.split__cta', { autoAlpha: 0, y: 24, stagger: .1 })
  .addLabel('choose')
  .to('.split__L', { xPercent: -100 }, '+=.3')
  .to('.split__R', { xPercent:  100 }, '<')
  .addLabel('doors');
```
- **Pinned:** `.split`. Each half is `overflow:hidden` and holds a `.track` three panels tall.
- **Hover expand (outside the scroll timeline):** `gsap.quickTo` on the CSS var `--split` (50 → 58, 0.6s). Both halves clip with `clip-path: inset(0 calc(100% - var(--split)*1%) 0 0)` (mirrored on the right). Use `pointerenter` / `pointerleave`, desktop only.
- **Click-to-commit:** `ScrollTrigger.getById('split')?.kill(true)`, then a standalone takeover tween, then `router.push('/services#settlements' | '/services#real-estate')`. Store the choice in `sessionStorage` (inside try/catch) so later CTAs and the Contact form default to that track.
- **Analytics:** fire `track_select` with `{ track: 'settlement' | 'real_estate' }`.
- **Accessibility:** both CTAs are real `<a>`/`<button>` elements, keyboard-focusable with visible focus rings. Check contrast on each half separately.

### Copy
- Centre H1: **Two paths. One standard of excellence.**
- Left: **Sell with certainty.** "Direct acquisitions with our own capital. No financing contingencies, no delays." Proof: "Offers in [48] hours · Close in [X] days."
- Right: **Your future payments, available now.** "We purchase structured settlements and annuities for a single lump sum." Proof: "Free, no-obligation quote · Court-approved."
- CTAs: **I'm selling property →** / **I have a settlement →**
- Under the split: **Not sure which applies? Speak with an advisor.**

### Mobile (<768px)
- **Stacked 50/50:** Real Estate on top, Settlements below, with a horizontal gold seam.
- Replace the counter-scroll with a **segmented gold pill toggle** (`Real Estate | Settlements`) plus a two-panel horizontal `scroll-snap-type: x mandatory` container that can be swiped.
- The doors reveal becomes a crossfade. Keep the tap-to-commit takeover (`clip-path` only).
- Two sticky bottom CTAs side by side ("Sell Property" / "Get Settlement Quote") collapse into one after a track is chosen. Add a tap-to-call icon.

### Acceptance criteria for Concept 4
- [ ] Counter-scroll stays perfectly in sync at every scroll speed, with no jitter at the pin start or end
- [ ] Snap lands cleanly on intro / proof / process / choose / doors
- [ ] Hover expand is smooth and never fights the scroll timeline
- [ ] Clicking either CTA at any scroll position works and routes with the track saved
- [ ] Reduced-motion and no-JS versions show both tracks and both CTAs as static content
- [ ] The mobile version is a separate layout, not a squeezed desktop one

---

## 4. Concept 1: Capital Allocation Ring

**Placement:** Home (revealed by Concept 4's doors) and the top of Services. **Length:** pinned 400vh.

**Core idea:** a gold ring, like a gold seal, pins on the left (45% width) and draws itself segment by segment while service cards scroll on the right. Segments: Structured Settlements, Real Estate Acquisitions, Direct Equity / Special Situations. The centre is a live counter.

| Scroll | What happens |
|---|---|
| 0% | Section pins on navy. A faint 1px slate ring outline. Bezel tick marks fade in clockwise. Card 1 rises: eyebrow "CAPITAL DEPLOYMENT", H2 "Patient capital. Precise allocation." |
| 25% | Segment 1 (Settlements, gold) draws clockwise from 12 o'clock with DrawSVG and a soft glow. The centre counter rolls to its share ([XX]%). Card 2 appears. |
| 50% | Segment 1 dims to 40%. Segment 2 (Real Estate, ivory with a gold edge) draws on. The ring rotates −12° so the active arc faces the copy. Card 3 appears with a property image (mask scale 1.08 → 1). |
| 75% | Segment 3 (Special Situations, bronze) draws on. A gold orbit dot travels the ring once. The centre switches to "Capital Deployed $[XX]M" counting up. |
| 100% | All segments brighten. The ring scales to 0.85 and moves 10% toward centre. A legend appears. Final card CTA: "Put your capital, or your future payments, to work" → Request a Quote / Speak with an Advisor. Pin releases. |

```ts
const tl = gsap.timeline({ scrollTrigger: { trigger: '.alloc', start: 'top top', end: '+=400%',
  pin: true, scrub: 1, anticipatePin: 1, snap: { snapTo: [0,.25,.5,.75,1], duration: .6 } }});
tl.fromTo('#seg1', {drawSVG:'0%'}, {drawSVG:'0% 42%', ease:'power3.inOut'}, .1)
  .to('#seg1', {opacity:.4}, .45)
  .fromTo('#seg2', {drawSVG:'42% 42%'}, {drawSVG:'42% 77%'}, .45)
  .to('.alloc__ring', {rotation:-12, transformOrigin:'50% 50%'}, .45)
  .fromTo('#seg3', {drawSVG:'77% 77%'}, {drawSVG:'77% 100%'}, .7)
  .to('.orbit-dot', {motionPath:{path:'#track', align:'#track'}, ease:'none'}, .75)
  .to(['#seg1','#seg2','#seg3'], {opacity:1}, .92)
  .to('.alloc__ring', {scale:.85, xPercent:10}, .92);
```
- The right column's cards run on the same scrollTrigger (`yPercent` 0 → −300).
- The counter is a `{val}` proxy tween with `Intl.NumberFormat` (compact currency).
- Desktop hover on an arc lifts it 6px outward along its bisector and shows a tooltip (deal count, typical ticket).
- The segment percentages (42/35/23) are **placeholders** from `content/figures.ts`.

**Copy:** Settlements "Future payments, converted to capital today." · Real Estate "We acquire residential and commercial property with speed and certainty." · Special Situations "Flexible capital for complex situations where conventional lenders hesitate."

**Mobile:** a 140px ring in a sticky strip at the top 30vh, with cards scrolling under it. Each card triggers its segment as a **discrete tween** (`onEnter`), not a scrub. Cut the orbit dot, hover and glow. Keep the counter.

---

## 5. Concept 2: Future Payouts to Immediate Liquidity

**Placement:** the Structured Settlements section of Services (full), plus a short teaser on Home. **Length:** pinned 500vh.

**Core idea:** about 240 dim dots (one per monthly payment) spread across a 20-year timeline. On scroll, time compresses: the dots break away, speed up and fuse into a glowing gold "Lump Sum" orb.

| Scroll | What happens |
|---|---|
| 0% | Pins on navy. A dotted line runs edge to edge, with years 2026 → 2046. "[$850] / month". H2 "Your settlement pays out over decades." Dots appear with a 2ms stagger, like rain. |
| 25% | The camera pans right through time. Life-event markers appear far down the line ("Home down payment", "Medical bills", "Business opportunity"). Caption: "Life doesn't wait 20 years." |
| 50% | The pan reverses. A gold J&J light sweeps in from the left. The line shortens (`scaleX` 1 → .35). Far-future dots break away first (stagger from `'end'`). H2: "We bring your future forward." |
| 75% | All dots stream along curves into one point (`power4.in`). The payment counter drops from 240 to 1. A single shockwave ring pulses out. |
| 100% | A gold orb scales up with `back.out(1.4)`. "[$XXX,XXX]" counts up. "One payment. On your timeline." CTA: "See what your future payments are worth today" → Get My Free Quote. The orb then lives on as a small gold badge on the sticky nav CTA. |

```ts
tl.to('.liq__track', {x:'-30vw', ease:'none'}, 0)
  .from('.liq__event', {autoAlpha:0, y:20, stagger:.05}, .05)
  .to('.liq__track', {x:0, ease:'power2.inOut'}, .25)
  .to('.liq__beam', {xPercent:100, autoAlpha:1}, .3)
  .to('.liq__line', {scaleX:.35, transformOrigin:'left'}, .35)
  .to(dots, { motionPath: i => ({path: curveTo(target, i), curviness:1.4}),
      scale:.4, fill:'#C5A059', stagger:{each:.002, from:'end'}, ease:'power4.in' }, .5)
  .fromTo('.liq__orb', {scale:.2, autoAlpha:0}, {scale:1, autoAlpha:1, ease:'back.out(1.4)'}, .86)
  .to(counter, {val: LUMP, onUpdate: render}, .86);
```
- With more than 150 dots, render them on **Canvas**: read `tl.progress()` in a `gsap.ticker` callback and interpolate the precomputed `{x0,y0,x1,y1,delay}`.
- Use `addLabel` for each chapter and add a four-tick progress rail on the right edge that `scrollTo`s each label.
- **Lead hook:** before the converge chapter, show an inline estimator ("Monthly payment $[ ] · Years left [ ]") that re-seeds the dot count and the final figure. Label it **illustrative only** and hand its values to the quote form.

**Mobile:** a vertical timeline (years run top to bottom), 60 SVG dots, `scrub: true`, a 300vh pin with three snap points (Waiting → Compression → Lump Sum). The last screen has a full-width sticky "Get My Free Quote" button with tap-to-call.

---

## 6. Concept 3: Institutional Ledger

**Placement:** About/Team, and a lighter version on Careers. **Length:** natural flow, about 600vh. **No pin**, CSS sticky only.

**Core idea:** a bound annual report. A sticky numbered index on the left (01 Overview · 02 Settlements · 03 Real Estate · 04 Case Studies) with a gold progress rule. On the right, an editorial spread with serif headlines, ledger-style figures and parallax cards.

| Scroll | What happens |
|---|---|
| 0% (01) | Ivory with a faint 12-column hairline grid. Headline mask-reveals by line: "Established capital for decisive moments." Ledger rows (Years Active [XX] · Capital Deployed $[XX]M · Transactions [XXX] · States [XX]) each draw a hairline, then count up. |
| 25% (02) | The gold marker slides to 02 and the background warms to stone. Three overlapping cards at parallax speeds 0.85 / 1 / 1.15. |
| 50% (03) | Chapter break to navy with ivory text. The property photo mask widens from 70% to 100% (`clip-path: inset()`). "Acquisition criteria / Close timeline / Deal size" cards float over it. |
| 75% (04) | Back to ivory. Three deal summaries slide in horizontally. Each gets a "Closed" stamp (scale 1.4 → 1, rotate −6°). |
| 100% | A gold "05 Begin" appears in the index. A principal's sign-off letter, with a signature drawn by DrawSVG, then **Request a Confidential Consultation**. |

```ts
// .ledger__index { position: sticky; top: 12vh; }
gsap.utils.toArray('.chapter').forEach((ch, i) => ScrollTrigger.create({
  trigger: ch, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && setActive(i) }));
gsap.to('.ledger__rule', { scaleY:1, transformOrigin:'top', ease:'none',
  scrollTrigger:{ trigger:'.ledger', start:'top top', end:'bottom bottom', scrub:true }});
gsap.utils.toArray('[data-speed]').forEach(el => gsap.to(el, { y: () => (1 - +el.dataset.speed) * 200,
  ease:'none', scrollTrigger:{ trigger: el.closest('.chapter'), scrub:true, invalidateOnRefresh:true }}));
```
- Background changes tween the CSS vars `--page-bg` / `--ink` in `onToggle` (0.8s), with no scrub.
- Index items call `lenis.scrollTo('#ch-02', { offset:-40, duration:1.4 })` and set `aria-current="step"`.
- Ledger figures are a semantic `<table>`. Animate only the `::after` hairline and the number.

**Mobile:** the index becomes a horizontal sticky tab strip under the nav with a sliding gold underline. Parallax is off. Case studies become a scroll-snap carousel. Keep the colour chapter changes.

---

## 7. Concept 5: Blueprint to Asset

**Placement:** Portfolio / Case Studies, one pinned chapter per deal (3–5 deals). **Length:** 250vh per deal.

**Core idea:** each deal starts as a gold-on-slate architectural line drawing, gains depth, resolves through a navy-and-gold duotone into a full-colour photo, and ends on hard outcome metrics plus a "Closed" seal. For settlement deals, the "blueprint" is a technical payment-schedule drawing that resolves into an ivory funded-amount certificate.

| Scroll | What happens |
|---|---|
| 0% | Charcoal slate with a faint gold blueprint grid. Tag: "Case 03 · Multifamily · [City, State]". The elevation draws in 1px gold from the bottom up, and dimension callouts tick in. |
| 25% | **Analysis.** The drawing tilts (`rotationX:8, rotationY:-14`, `perspective:1400px`). Data tags pin to it ("Acquired below replacement cost"). Strokes thicken from 1 to 1.5px. |
| 50% | **Acquisition.** The duotone photo wipes in diagonally under the lines (`clip-path: polygon()`, from bottom-left). Lines stay at 60%. This overlap is the signature frame. |
| 75% | **Asset.** Crossfade to the full-colour photo. Lines fade out. Ken Burns push from 1 to 1.08. A frosted-navy outcome panel slides in from the right. |
| 100% | **Outcome.** Purchase Price, Capital Deployed and Time to Close count up. A gold "Closed" seal draws on. "Have a similar property? Request an offer →". The next deal begins. |

```ts
gsap.utils.toArray('.deal').forEach(deal => {
  const q = gsap.utils.selector(deal);
  const tl = gsap.timeline({ scrollTrigger:{ trigger: deal, start:'top top', end:'+=250%', pin:true, scrub:1, anticipatePin:1 }});
  tl.from(q('.bp path'), {drawSVG:0, stagger:{each:.004, from:'end'}, ease:'none', duration:.25})
    .to(q('.bp'), {rotationX:8, rotationY:-14, ease:'power2.inOut'}, .2)
    .from(q('.tag'), {autoAlpha:0, y:12, stagger:.05}, .25)
    .fromTo(q('.duo'), {clipPath:'polygon(0 100%,0 100%,0 100%,0 100%)'},
                       {clipPath:'polygon(0 100%,0 0,100% 0,100% 100%)', ease:'power3.inOut'}, .45)
    .to(q('.bp'), {rotationX:0, rotationY:0, opacity:.6}, .45)
    .to(q('.photo'), {autoAlpha:1}, .68)
    .to(q('.bp path'), {autoAlpha:0, stagger:{each:.002}}, .7)
    .fromTo(q('.photo img'), {scale:1}, {scale:1.08, ease:'none'}, .68)
    .from(q('.outcome'), {xPercent:110, ease:'expo.out'}, .78)
    .add(countUp(q('.metric')), .85)
    .from(q('.seal circle'), {drawSVG:0}, .92);
});
```
- Each deal has three aligned layers from one master artboard: an SVG line drawing (150–400 paths, run through SVGO with `precision:1`), a duotone WebP, and a colour AVIF/WebP at 2400px. Until real assets arrive, build with placeholder SVGs.
- Decode the next deal's images early in the previous chapter's `onLeave`.
- Add a filter bar (All · Real Estate · Settlements · Special Situations) that kills, rebuilds and refreshes the ScrollTriggers.
- Deal data comes from `content/deals.ts`. Only real, client-approved deals, anonymised where needed.

**Mobile:** no 3D tilt. Merge the drawing into **one path**. A 150vh pin with three snapped discrete states (Blueprint → Photo → Outcome). Use solid navy at 92% instead of `backdrop-filter` on low-end Android.

---

## 8. Page mapping and build order

| Page | Primary | Supporting | Conversion |
|---|---|---|---|
| Home | **Concept 4 (hero)** | Doors reveal Concept 1, then the Concept 2 teaser | Track choice → tailored form |
| About / Team | Concept 3 | Team portrait mask reveals | Confidential consultation |
| Services | Concept 2 (full) + Concept 1 | Process steps | Estimator → quote |
| Portfolio | Concept 5 | Filters, Closed seals | Request an offer |
| Careers | Concept 3 (light) | No pins | Apply |
| Contact | None (fast and still) | Gold seam divider | Form + tap-to-call |

**Build order:** shared tokens, fonts and layout → **Concept 4** → Concept 1 (behind 4's doors) → Concept 2 + estimator → Concept 3 → Concept 5 → remaining pages → QA pass.

Use no more than one heavy pinned centrepiece per page, except Home, where 4 flows into 1.

## 9. Compliance (settlement copy)

- US state Structured Settlement Protection Acts require court approval of each transfer, and many require disclosure of the discount rate. IRC §5891 penalises transfers made without a qualified order. **All settlement copy must be reviewed by the client's counsel.**
- Write "on your timeline" or "fast", never "instant". The visual "immediate lump sum" is a metaphor, so put a court-approval line next to it.
- Label every estimator output and example figure as **illustrative, not an offer**.

## 10. Definition of done

- [ ] All 6 pages are built, responsive, and work without JS and with reduced motion
- [ ] Concept 4 meets every acceptance criterion in section 3
- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95
- [ ] No ScrollTrigger leaks on route change (check `ScrollTrigger.getAll().length`)
- [ ] All placeholders are listed in `content/figures.ts`, with a `PLACEHOLDERS.md` for the client
- [ ] Contact and quote forms validate inline and carry over the chosen track

Start now: inspect the repo, post your plan, then build **Concept 4**.
