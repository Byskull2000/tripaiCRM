# TripAI: Automotive Sales Intelligence

A CRM dashboard for **MEI Group**, a car dealer in Dallas-Fort Worth. It gives the manager one place to see what needs a decision today: customers nobody has called, ads waiting for approval, cars that do not sell, and how each salesperson is doing.

> **Status: demo (MVP).** Front end only. All data is synthetic, the integrations are mocked and there is no backend. Buttons such as Call, Send or Launch show a notice and change nothing.

## Who it is for, and what it gives them

The main user is the **day-to-day manager** (Jose Gonzalez in the demo), who reports to the president.

| The manager's question | Where the CRM answers it |
|---|---|
| What do I do first today? | **Daily round**: about eight decisions, one at a time, each with its action ready to approve |
| How much money are we letting go cold? | *Pipeline health*: open leads split into healthy, cooling and at risk, with their value |
| Who is doing well, and who needs help? | **Performance**, **Salespeople** and **Activity** |
| Which cars are costing us money? | **Inventory**, *Profit*: what each car leaves after its days on the lot, and whether to keep it, lower its price or send it to auction |
| What should we buy, and what not? | **Inventory**, *What to buy*: customers asking for each model against the cars for sale |
| How long does a new customer wait for us? | **Performance**, *Response*: first reply times, who is waiting now and missed appointments |
| Is the advertising worth it? | **Marketing**, *Profit*: cost per car sold and what each campaign leaves, not only the cost per lead |
| Is anyone waiting for an answer? | **Inbox** (email, SMS, WhatsApp, Amazon Connect) and **Appointments** |

The idea behind every screen: *managers want warnings, not reports*. Each one opens with a sentence that says what is going on, and puts what needs a decision above the numbers.

## Run it

Requires Node.js 22.12 or newer (the tests need it).

```
npm install
npm run dev          # http://localhost:5173
npm run build        # type check + production build into dist/
npm run lint
npm test             # business rules, with Vitest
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
| | Inventory (stock, profit, what to buy) | `VehicleInventory.tsx`, `InventoryProfit.tsx`, `InventoryDemand.tsx` |
| | Marketing (campaigns, profit, Facebook, create) | `MarketingCenter.tsx`, `MarketingProfit.tsx` |
| Team | Salespeople | `SalespersonDashboard.tsx` |
| | Performance (sales, response) | `TeamPerformance.tsx`, `TeamResponse.tsx` |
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
│   └── *.tsx          Shell, and the pieces that know about leads and cars
├── data/              Demo data and the rules calculated from it, with their tests
└── lib/               Formatting, status labels, icons and tones
```

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, Motion (animations), Recharts, lucide-react (icons), Inter (self-hosted font).

## Design system

Minimal and quiet: white surfaces, thin borders, one accent color. Color always means something.

### Rules

1. **Compose screens from global components.** If a pattern shows up twice, move it to `components/ui/`.
2. **Use tokens, never loose colors.** Tailwind's default palette is turned off in `index.css`, so `bg-blue-500` does not exist. To rebrand the app, change the `accent*` tokens.
3. **Say what a color means, not which color it is.** Components take a `tone`: `neutral`, `accent`, `good`, `warn`, `bad`, `info` or `progress`. A status color always comes with a label.
4. **Icons come from `lucide-react`.** No emojis in the interface.
5. **Red is the brand and the call to act.** It marks the main action (one `primary` button per area), the selection and what waits for the user. Bars and lines that only show an amount use `data` (blue); different kinds of thing (lead source, type of car) take their icon and color from `lib/icons.ts`.
6. **Motion explains, it does not decorate.** Short entrances, sliding selection and panels that come from where they live. Everything respects *reduce motion*.
7. **Phones matter as much as desktops.** The breakpoint is 768 px (`md`). From there to 1024 px the menu stays as icons and opens on top of the screen. Tables become lists, panels fill the screen, buttons and fields get bigger, key figures sit in a compact grid, tabs take the whole width and filters go behind a button. Above it, give secondary table columns a `from` so they hide when the table is narrow. Names and values wrap to a second line instead of being cut. Rows that slide sideways use `slide-x`, which fades the edge that has more behind it.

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
| `FilterTabs` | A filter with many options: tabs on a computer, a select on a phone |
| `Filters` | The filter selects of a list: in the row on a computer, behind one button on a phone |
| `Field`, `Input`, `Textarea`, `Select`, `SearchInput`, `FilterSelect`, `Switch` | Forms and filters |
| `Badge`, `StatusBadge`, `Tag`, `Avatar`, `Tile` | Status, labels, people and things |
| `Meter`, `ScoreBar`, `ScoreRing` | Progress and scores |
| `TrendArea`, `RankBars`, `TickBar` | Change over time, comparing amounts, parts of a whole |
| `demoToast`, `showToast` | Short notices. `demoToast` adds that nothing was really sent |

### Navigation

The address says where you are (`#/leads`, `#/inventory/profit`), so Back, Forward and reload work. Change screen or tab with `onNavigate`, never with local state. What the user chooses on a screen (filter, search, view, page) uses `useUrlState` instead of `useState`, so it is still there after Back; a `SummaryLink` in a screen's description opens it already filtered. `Overlay` (and so `Drawer` and `Modal`) already closes with Back; for anything else that opens on top of a screen, use `useBackToClose` from `src/lib/history.ts`.

### Adding a screen

1. Create `src/views/MyScreen.tsx` with `<Page title="…" description="…">` as its root.
2. Add its id and menu entry in `src/components/navigation.ts`. The menu, the search and the breadcrumb pick it up.
3. Add its case in `renderView` in `src/App.tsx`. The build fails until you do.

## Data and rules

`src/data/mockData.ts` creates every record from a fixed seed (45 salespeople, 354 vehicles, 128 leads), with dates relative to today. Totals, rankings and warnings are calculated from those records, so they match everywhere.

What the manager does with a message is kept apart from those records, in `src/data/inbox.ts`. Opening it removes its dot; the customer keeps waiting, on every screen, until somebody answers in the Inbox or in the daily round. A reload starts over.

The rules that decide what gets the manager's attention are in `src/data/insights.ts`:

| Rule | Value |
|---|---|
| Cooling lead | 4 days without contact |
| Lead at risk | 10 days without contact |
| Order of the leads | At risk, cooling, healthy, closed; inside each group, budget × score |
| Order of the stock | Available, reserved, in service, sold; inside each group, longest on the lot |
| Aging vehicle | Available and more than 60 days on the lot |

The rules about money are next to the figures they use, each with its tests (`*.test.ts`):

| File | Rule | Value |
|---|---|---|
| `profit.ts` | Profit today | Price − cost − $40 for each day on the lot |
| | Keep a car | It still earns and has been here 60 days or less |
| | Lower the price or send it to auction | Whichever leaves more. Lowering counts a 3% cut and 30 more days; the auction, the market value minus $400 in fees |
| `demand.ts` | Buy more | As many customers as cars for sale, or more, and none of those cars is aging. With a car to show, it takes at least two customers |
| | Offer what you have | The same, but some of those cars are aging |
| | Stop buying | Four or more cars for each customer |
| | The car a customer wants is not here | Suggest the same model of another year, or one of the same category, with the price closest to the budget |
| `response.ts` | Goal for the first reply | 15 minutes |
| `adProfit.ts` | Campaign that earns well | Its cars leave $3 or more for each ad dollar. Below $1 it loses money |

### The daily round

`src/data/round.ts` picks the decisions from those rules, in this order:

1. The customer who wrote and has no reply.
2. The three leads at risk with the most to lose.
3. The aging car that the most customers asked for, with a message ready for them.
4. The car to move that leaves the least, of another model, with the option that leaves more.
5. A car to buy: the model that is running out with the most customers, when there is one below its market value.
6. An ad that waits for approval.

Each one has a main action, an alternative and *Later*. To hand a customer over, it suggests the salesperson who is active now and converts best. When the car a customer wants is not for sale, the card says so and the message offers the closest one.

The answers are in `src/data/roundProgress.ts`. They are saved in the browser and start again every day. With a real backend, that is the place to send each action.

Some figures are samples that do not come from those records: the months before the current one, the activity of the team, the campaigns, the ad approval queue and the statistics of each integration.

These are samples too, and their screens say so. Before anyone makes a decision with them, connect the source:

| Sample figure | Where the real one comes from |
|---|---|
| What each car cost | CDK |
| Market value of each car | Cox MMR |
| Cost of a day on the lot ($40) and auction fee ($400) | The dealer's accounting |
| Cars for sale elsewhere | MEI Acquisition |
| First reply times | NEO CONNECT |
| Missed appointments | The appointment calendar |
| Cars sold and profit by campaign | Matching CDK sales with the leads of each ad |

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
