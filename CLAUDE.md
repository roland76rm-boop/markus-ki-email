# MarkusKI — Gmail Dashboard

KI-gestütztes Gmail Dashboard mit automatischer E-Mail-Kategorisierung via Claude AI.

## Links
- **GitHub:** https://github.com/roland76rm-boop/markus-ki-email
- **Vercel (Production):** https://markus-ki-email-oyl4vwoss-rolands-projects-0fbc8a46.vercel.app
- **Lokal:** http://localhost:3000

## Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Auth:** NextAuth v5 (Auth.js) mit Google OAuth
- **Gmail API:** `googleapis` npm package
- **KI:** Anthropic Claude Haiku (für Kategorisierung)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Styling:** Tailwind CSS, Dark-Theme (slate-950 bg)

## Architektur

```
app/
├── page.tsx              ← Login Page (Google OAuth)
├── dashboard/            ← Übersicht: Stats, Charts, Recent Emails
│   ├── page.tsx          (Server Component, holt Session)
│   └── DashboardContent.tsx (Client Component, nutzt AppShell-Context)
├── emails/               ← E-Mail-Liste mit Filter/Suche
│   ├── page.tsx
│   ├── EmailsContent.tsx
│   └── [id]/page.tsx     ← Detail-Ansicht (Server-Side Gmail-Fetch)
├── api/
│   ├── auth/[...nextauth]/  ← NextAuth Handler
│   ├── emails/              ← GET: Liste (mit in-memory Cache 5min)
│   ├── emails/[id]/         ← GET: Detail, PATCH: Aktionen
│   ├── categories/          ← GET: alle Kategorien
│   └── sync/                ← POST: Cache-Refresh trigger

components/
├── layout/
│   ├── AppShell.tsx      ← Context-Provider: emails, categories, loading, sync
│   ├── Sidebar.tsx       ← Kategorie-Navigation, Sync-Button, Logout
│   └── Header.tsx        ← User-Info, Notifications
├── dashboard/            ← StatsGrid, CategoryChart, TimelineChart, TopSenders, RecentEmails
├── emails/               ← EmailListView, EmailDetailView
└── ui/Badge.tsx          ← CategoryBadge, PriorityBadge

lib/
├── gmail.ts              ← Gmail-Client, parseFrom, decodeBody, getHeader
├── claude.ts             ← categorizeEmail(), dynamische Kategorie-Erstellung
└── categories.ts         ← BASE_CATEGORIES (11 fix), makeCategory() für neue
```

## Kategorien
**Fix:** Rechnung, Newsletter, Arbeit, Privat, Shopping, Reisen, Bank/Finanzen, Spam, Finanzamt, SVS, KI, Sonstiges

**Dynamisch:** Claude erfindet neue Kategorien automatisch (z.B. "Versicherung", "Lieferung") und gibt sie zurück — werden im AppShell-Context gesammelt und in der Sidebar angezeigt.

## ENV Variables (Vercel Dashboard eintragen!)
```
NEXTAUTH_SECRET=<random 32+ chars>
NEXTAUTH_URL=https://<deine-vercel-domain>
GOOGLE_CLIENT_ID=<Google Cloud Console>
GOOGLE_CLIENT_SECRET=<Google Cloud Console>
ANTHROPIC_API_KEY=<Anthropic Dashboard>
```

## Google Cloud Console Setup
1. https://console.cloud.google.com → Neues Projekt
2. APIs & Services → Gmail API aktivieren
3. OAuth 2.0 → Redirect URI: `https://<vercel-domain>/api/auth/callback/google`
4. Scopes: `gmail.readonly`, `gmail.modify`

## Lokal entwickeln
```bash
cd ~/projects/MarkusKI
cp .env.example .env.local  # Keys eintragen
npm run dev
```

## Deploy
```bash
git push  # → Vercel auto-deploy (wenn GitHub-Integration aktiv)
# oder manuell:
vercel --prod
```

## Bekannte Einschränkungen
- E-Mail-Cache (in-memory) resettet bei Serverless Cold Start → dann neu laden
- Für persistenten Cache: Vercel KV einbinden (zukünftig)
- E-Mail-Body: nur Text-Part wird angezeigt (kein HTML-Renderer)
- Google OAuth Consent Screen: für andere User → App muss "Verified" sein (Google Policy)
