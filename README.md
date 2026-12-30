# TripAI: Automotive Sales Intelligence

A CRM dashboard for **MEI Group**, a car dealer in Dallas-Fort Worth. It gives the manager one place to see what needs a decision today: customers nobody has called, ads waiting for approval, cars that do not sell, and how each salesperson is doing.

> **Status: demo (MVP).** Front end only. All data is synthetic, the integrations are mocked and there is no backend. Buttons such as Call, Send or Launch show a notice and change nothing.

## Who it is for, and what it gives them

The main user is the **day-to-day manager** (Jose Gonzalez in the demo), who reports to the president.

| The manager's question | Where the CRM answers it |
|---|---|
| What do I do first today? | **Daily round**: about seven decisions, one at a time, each with its action ready to approve |
| How much money are we letting go cold? | *Pipeline health*: open leads split into healthy, cooling and at risk, with their value |
| Who is doing well, and who needs help? | **Performance**, **Salespeople** and **Activity** |
| Which cars are costing us money? | **Inventory**, *Time on lot*: available vehicles past 60 days |
| Is the advertising worth it? | **Marketing**: spend, leads and cost per lead by campaign and platform |
| Is anyone waiting for an answer? | **Inbox** (email, SMS, WhatsApp, Amazon Connect) and **Appointments** |

The idea behind every screen: *managers want warnings, not reports*. Each one opens with a sentence that says what is going on, and puts what needs a decision above the numbers.

## Run it

Requires Node.js 20 or newer.

```
npm install
npm run dev          # http://localhost:5173
npm run build        # type check + production build into dist/
npm run lint
```

## Screens

| Group | Screen | File in `src/views/` |
|---|---|---|
| Overview | Dashboard | `ExecutiveDashboard.tsx` |
| | Daily round | `DailyRound.tsx` |
| | Assistant | `AIAssistant.tsx` |
| Sales | Leads (table and board) | `LeadsFollowups.tsx` |
| | Inbox | `CustomerInbox.tsx` |
| | Appointments (agenda and calendar) | `Appointments.tsx` |
| | Inventory (grid and list) | `VehicleInventory.tsx` |
| | Marketing | `MarketingCenter.tsx` |
| Team | Salespeople | `SalespersonDashboard.tsx` |
| | Performance | `TeamPerformance.tsx` |
| | Activity | `ActivTrak.tsx`, `ActivTrakDaily.tsx` |
| Workspace | Integrations | `IntegrationCenter.tsx` |
| | Users | `UserManagement.tsx` |
| | Guide | `ManagerGuide.tsx` |

Two tools work from any screen: **global search** (Ctrl K or ⌘ K) and the **live demo**, which plays the journey of a customer from the ad to the signed deal.

## Project structure

```
src/
├── App.tsx            Shell: which screen is open, menu, search and live demo
├── index.css          Design tokens (colors, type, radii, shadows, animations)
├── views/             One file per screen
├── components/
│   ├── ui/            Global components, with no business logic
│   ├── charts/        Global charts
│   └── *.tsx          Shell, and the pieces that know about leads
├── data/              Demo data and the rules calculated from it
└── lib/               Formatting, status labels, icons and tones
```

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, Motion (animations), Recharts, lucide-react (icons), Inter (self-hosted font).

## Design system

Minimal and quiet: white surfaces, thin borders, one accent color. Color always means something.

### Rules

1. **Compose screens from global components.** If a pattern shows up twice, move it to `components/ui/`.
2. **Use tokens, never loose colors.** Tailwind's default palette is turned off in `index.css`, so `bg-blue-500` does not exist. To rebrand the app, change the `accent*` tokens.
3. **Say what a color means, not which color it is.** Components take a `tone`: `neutral`, `accent`, `good`, `warn`, `bad` or `info`. Red is only for what needs attention, and a status color always comes with a label.
4. **Icons come from `lucide-react`.** No emojis in the interface.
5. **Black is for the main action.** One `primary` button per area.
6. **Motion explains, it does not decorate.** Short entrances, sliding selection and panels that come from where they live. Everything respects *reduce motion*.
7. **Phones matter as much as desktops.** The breakpoint is 768 px (`md`). From there to 1024 px the menu stays as icons and opens on top of the screen. Tables become lists, panels fill the screen, buttons and fields get bigger. Above it, give secondary table columns a `from` so they hide when the table is narrow. Names and values wrap to a second line instead of being cut. Rows that slide sideways use `slide-x`, which fades the edge that has more behind it.

### Global components

| Component | Use it for |
|---|---|
| `Page`, `Toolbar`, `Count` | Frame of every screen, filter row, number of results |
| `Card`, `CardHeader`, `CardButton` | Containers, and cards that are clickable as a whole |
| `StatStrip`, `Delta`, `AnimatedNumber` | Key figures at the top of a screen |
| `DataTable`, `Pagination` | Lists; `mobileRow` sets how a row looks on a phone |
| `SwipeCard` | Deciding one thing at a time: right to do it, left for later. Always with buttons too |
| `Drawer`, `Modal`, `Overlay` | Record details, forms and confirmations. Wrap them in `<AnimatePresence>` |
| `DetailList`, `FigureRow`, `SectionLabel`, `Notice`, `EmptyState` | Content of detail panels, messages and empty results |
| `Button`, `IconButton`, `Segmented` | Actions, and switching between views or filters |
| `Field`, `Input`, `Textarea`, `Select`, `SearchInput`, `FilterSelect`, `Switch` | Forms and filters |
| `Badge`, `StatusBadge`, `Tag`, `Avatar`, `Tile` | Status, labels, people and things |
| `Meter`, `ScoreBar`, `ScoreRing` | Progress and scores |
| `TrendArea`, `RankBars`, `TickBar` | Change over time, comparing amounts, parts of a whole |
| `demoToast`, `showToast` | Short notices. `demoToast` adds that nothing was really sent |

### Adding a screen

1. Create `src/views/MyScreen.tsx` with `<Page title="…" description="…">` as its root.
2. Add its id and menu entry in `src/components/navigation.ts`. The menu, the search and the breadcrumb pick it up.
3. Add its case in `renderView` in `src/App.tsx`. The build fails until you do.

## Data and rules

`src/data/mockData.ts` creates every record from a fixed seed (45 salespeople, 354 vehicles, 128 leads), with dates relative to today. Totals, rankings and warnings are calculated from those records, so they match everywhere.

The rules that decide what gets the manager's attention are in `src/data/insights.ts`:

| Rule | Value |
|---|---|
| Cooling lead | 4 days without contact |
| Lead at risk | 10 days without contact |
| Order of the leads at risk | Budget × score |
| Aging vehicle | Available and more than 60 days on the lot |

### The daily round

`src/data/round.ts` picks the decisions from those rules, in this order:

1. The customer who wrote and has no reply.
2. The three leads at risk with the most to lose.
3. The aging car that the most customers asked for, with a message ready for them.
4. The car that has been on the lot the longest, of another model, with an ad ready.
5. An ad that waits for approval.

Each one has a main action, an alternative and *Later*. To hand a customer over, it suggests the salesperson who is active now and converts best. The suggested price cut is 3% (`PRICE_CUT`).

The answers are in `src/data/roundProgress.ts`. They are saved in the browser and start again every day. With a real backend, that is the place to send each action.

Some figures are samples that do not come from those records: the months before the current one, the activity of the team, the campaigns, the ad approval queue and the statistics of each integration.

To connect real data, replace the exports of `src/data/` with API calls. The assistant's answers are in `src/data/assistant.ts`.

## Related projects

| Project | Folder | What it does |
|---|---|---|
| Ad Image Studio | `AdImageNonBranded/` (this repository) | Removes MEI branding from vehicle photos. A separate app with its own `package.json` |
| MEI Ads | `../mei-ads` | Writes vehicle ads in English and Spanish, and publishes them after a person approves them |
| MEI Acquisition | `../mei-acquisition` | Collects vehicle listings the dealer could buy |

They are not connected to this dashboard yet.

To run Ad Image Studio:

```
cd AdImageNonBranded
npm install
npm run dev          # http://localhost:5173/AdImageNonBranded/
npm run build
```

`npm run dev` and `npm run build` copy the OpenCV.js engine from `node_modules` into `public/vendor/` (`scripts/copy-opencv.mjs`). That folder is generated and is not part of the source.

- `AdImageNonBranded/src/lib/pipeline.ts`: branding removal (wall logo, turntable lettering, brush refinement, inpainting).
- `AdImageNonBranded/lambda/index.mjs`: AWS Lambda proxy for Stability AI (Step 2). Not deployed yet.

## Deployment

Both apps are static sites in the S3 bucket `tripai-mei-group-demo` (us-east-1).

| App | Live URL |
|---|---|
| Dashboard | http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/ |
| Ad Image Studio | http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/AdImageNonBranded |

You need AWS CLI v2 and credentials for the bucket. `deploy.config.ps1` has the shared settings, and `deploy.ps1` publishes the dashboard. It leaves out `AdImageNonBranded/` so it does not delete the image app. AWS credentials are never stored in files; use your own AWS CLI profile, not the root account.

**The live site runs an older version.** Neither the code cleanup nor the new interface has been deployed.

## Pending

From the review in `CODE_REVIEW.md`:

- `AdImageNonBranded/deploy.ps1` still uploads `public/vendor/opencv.js`; the file is now `opencv-<version>.js`. Update it (and use `deploy.config.ps1`) before deploying the image app.
- `AdImageNonBranded/setup-stability.ps1` still needs a long random access code, temp-file cleanup in try/finally, reserved concurrency, and localhost CORS only in a dev mode (F-03, F-10, F-15).
- Needs the owner's approval: HTTPS through CloudFront (F-02) and replacing the root AWS key with a limited IAM user (F-01).

Already done: the review fixes for the dashboard (consistent data, safe rendering of assistant replies, sorting, error boundary, validation of stored users, local dates) and for Ad Image Studio (race conditions, memory leaks, image size limits, access code only in memory, HTTPS-only endpoint, faster pipeline, hardened Lambda, versioned OpenCV file).
