# Code Log — huda-graduations

Format: `DD/MM/YYYY: <summary>`
Keep each entry to one line. Log after every coding session.

---

10/07/2026: initialized docs folder — context.md, ui-ux-rules.md, ai-flow-rules.md, code-constraints.md, code-log.md
10/07/2026: scaffolded full project — installed html-to-image/jspdf/zustand, built constants, rateLimit, exportHelpers, useCountdown, useExport, LoadingCircle, LoadingPage, CountdownTimer, MapButton, DownloadButtons, InviteCardExport, InviteCard, InvitePageView, HomeForm, useHomeForm, all pages (home/invite/loading), layout with Sonner, globals.css palette; 0 TS errors
10/07/2026: UI overhaul — 50% bg image + 55% cream split, serif font on card, bold guest name text-4xl with amber border-b, 2-box countdown (ngày+giờ only), address always visible + clickable anchor, export gradient softened to pastel cream; 0 TS errors
10/07/2026: fixed font (Playfair Display + Be Vietnam Pro Vietnamese subsets), 50% bg on export card, text hierarchy — guest name largest (text-3xl online/fontSize:40 export), date/time 2nd prominent, countdown compact text-2xl, no system font-serif anywhere; 0 TS errors
10/07/2026: v3 layout rewrite — flexbox column replaces absolute positioning on InviteCard + InviteCardExport, image fixed height (220px online / 450px export), content in normal flow below image, export uses inline styles only, InvitePageView wrapper justify-start py-8; 0 TS errors
18/07/2026: UX polish — HomeForm: min-h-dvh + justify-start + pt-16 + scrollIntoView onFocus (mobile keyboard fix); constants: datetime 10:00→10:30 SA; CountdownTimer: compact boxes (px-3 py-2 min-w-[60px] text-xl); InviteCard: cardFlipIn CSS animation via globals.css (rotateX perspective flip, 0.8s delay, spring easing)
18/07/2026: InviteCard two-face 3D flip — back face (hcmue.webp + "Thiệp Mời" label), front face (invitation content); CSS: card-flip-wrapper/card-face-front/card-face-back with preserve-3d + backface-visibility:hidden; rotateY(180deg→0deg) after 1s
18/07/2026: route refactor — deleted src/app/invite/[slug], added src/app/[hostName] (page + loading), created features/invite/utils/fetchSheet.ts (TSV fetch + parse), replaced hardcoded EVENT with EventConfig type in constants.ts, updated InviteCard/InviteCardExport/CountdownTimer/MapButton/InvitePageView to accept EventConfig as props, updated useCountdown to accept target:Date param, updated HomeForm+useHomeForm to collect hostName and redirect to /{hostName}, created src/components/NotFound.tsx (Vietnamese 404); 0 TS errors
18/07/2026: refactored to 3-step flow — /, /[hostName] (sharing page), /[hostName]/[guestName] (invite card); added displayName to sheet schema and EventConfig; created features/host/HostPage.tsx, features/home/actions.ts (checkHostExists server action), app/[hostName]/[guestName]/page.tsx + loading.tsx; home form validates against sheet before redirect; 0 TS errors
04/12/2026: thêm điều chỉnh độ mờ và hòa viền khối nội dung; căn chỉnh dòng địa chỉ và liên hệ trên thiệp
