Kategori: Launchpad
Tagline: Your hold time is your share.
Plattform: Raydium LaunchLab (egen plattform-config, skapas på /setup)
CA: F9L831FeAKRkuSnz9KDtzUQR5PSpvwps1MR6YYVEY1jc   Domän: tenure.trade (Vercel: tenure-sigma.vercel.app)   X: @TenureTrade

# TENURE ($TENURE)

En launchpad på Raydium LaunchLab där varje coins fees går tillbaka till dess egna holders, viktat efter **bag × hold-tid**. Multiplikatorn växer varje minut från 1× till 5× på 24 timmar (2× efter 1 h, 3× efter 4 h, 4× efter 12 h, 5× efter 24 h). En sälj eller en överföring ut nollställer klockan, och tokens som köps senare får en egen klocka. Varje coin får en **tenure**: snittid som de största holders har hållit, och andel av deras tokens som hållits över 24 h. Explore går att sortera på tenure.

Byggd från launchpad-mallen (MOAT-motorn). Hero: holders som ringar som sluts efter 24 h. Tema: vit (paper), svart text, kobolt, Manrope.

## Avgifter

- 1 % per trade på kurvan går till plattformen: 0,7 % tillbaka till coinens holders efter tenure, 0,3 % köper tillbaka $TENURE.
- LaunchLab tar sina egna 0,25 %.
- Kurva: LaunchLabs standard. LP:n bränns vid graduering. Ingen creator fee.
- Ändras i `shared/brand.ts` (`ECON`, `TENURE.holderShare`, `STREAK_TIERS`).

## Vad som är riktigt / larp

**Riktigt (on chain):**
- Hela launch-flödet på egen LaunchLab-plattform: `/setup`, `/launch`, explore, coin-sidor, treasury, docs.
- Holder-tavla per coin: bag, hold-tid per token, multiplikator och andel, läst från kedjan (Helius RPC).
- Tenure per coin (snittid och andel över 24 h) på kort, coin-sida och sortering på explore.
- Bundle-scan av första blocket. Bundlade wallets får ingen andel.
- Treasury-saldo och alla utbetalningar med transaktion (receipts).

**Larp / märkt:**
- Hero-ringarna är en simulering, märkt "example coin · simulated".
- "How a round is cut" på /rewards använder exempelsiffror, märkt "Sample numbers", tills det finns volym.
- Utbetalningarna skickas för hand från treasury i rundor och annonseras på X först. Sajten säger det.

## Fyll i vid launch

1. **Vercel:** projektet `tenure` finns (Vite) med Blob store `tenure-blob` kopplad. Sätt `RPC_URL` till en Helius-nyckel.
2. **Treasury:** ny Phantom-plånbok med cirka 0,05 SOL. Öppna `/setup`, koppla plånboken och godkänn en gång.
3. Sätt `PLATFORM_ADMIN` i Vercel till plånbokens adress och deploya om.
4. Launcha första coinen från `/launch`. Lägg dess CA i `PROOF_LAUNCH` i `shared/brand.ts`.
5. När $TENURE är live: sätt `TOKEN_CA` i Vercel (och gärna `BRAND.ca`).

## Kolla efter deploy

- `https://tenure.trade/api/selftest`: `results[].err` ska vara `null` och `curveProblems` tom.
- Typsnitten laddar (Manrope), ringarna rör sig och "Sell half your bag" nollställer din ring.
- og-bilden syns när länken klistras in i X.
- En coin-sida visar Tenure-panelen och Tenure board efter någon minut.

## Filer

| Fil | Vad |
| --- | --- |
| `shared/brand.ts` | namn, avgifter, kurva, funktioner, multiplikator-kurvan, `TENURE`, `WORDS` |
| `src/brand/theme.ts` | tema, typsnitt, layout |
| `src/brand/copy.tsx` | alla texter |
| `src/brand/Mark.tsx` | loggan (urtavla med svept andel) |
| `src/brand/scenes/Rings.tsx`, `sim.ts` | hero-ringarna |
| `src/brand/SampleRound.tsx` | exempelrundan på /rewards |
| `api/_lib/holders.ts` | hold-tid per token och tenure-siffran |
| `grafik/` | pfp.jpg, banner.jpg, launch.jpg, og.jpg (variant B, logga E), cfg.json för omrendering, x-kit.md och x-kit-280.md |

Skript (körs av Claude, inte för hand): `scripts/qa.py`, `scripts/brand_assets.py`, `scripts/preview_themes.py`.
