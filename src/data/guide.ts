import type { View } from '../components/navigation';

/** What each screen is for and what to look at. Texts of the Guide screen. */
export const guideSections: { view: View; summary: string; tips: string[] }[] = [
  {
    view: 'executive',
    summary: 'Your home base. It starts with what needs a decision today, then shows how the month is going.',
    tips: [
      'Start with your daily round: it shows the next decisions and how much money depends on them.',
      'Ad approvals shows how many ads are waiting for your OK.',
      'Monthly revenue compares the team with the previous months.',
    ],
  },
  {
    view: 'round',
    summary: 'The few decisions of the day, one at a time, each with its action ready.',
    tips: [
      'Swipe right to do it and left to leave it for later. On a computer, use the buttons.',
      'You can edit any message before you send it, and undo your last answer.',
      'It remembers where you stopped, and starts again every day.',
    ],
  },
  {
    view: 'leads',
    summary: 'Every customer inquiry. Find the ones nobody has called and see who owns them.',
    tips: [
      `The health label counts days without contact: green is recent, amber is cooling, red is at risk.`,
      'Leads that score above 80 are hot and need contact the same day.',
      'The board view shows how many leads are stuck in each stage.',
    ],
  },
  {
    view: 'inbox',
    summary: 'All inbound messages from SMS, email, WhatsApp and Amazon Connect.',
    tips: [
      'Unread messages carry a dot. Waiting shows who still has no reply, opened or not.',
      'If a message is more than 2 hours old with no reply, escalate it to the assigned salesperson.',
    ],
  },
  {
    view: 'appointments',
    summary: 'Test drives, deliveries, service visits and consultations.',
    tips: [
      "Check this every morning to confirm today's appointments are staffed.",
      "Pending means the customer hasn't confirmed. Have your team call them.",
      'The calendar shows which days are busy; pick a day to see its appointments.',
    ],
  },
  {
    view: 'inventory',
    summary: 'All vehicles from the CDK feed: what is for sale, what each car leaves and what to buy.',
    tips: [
      'Profit shows what each car leaves after its days on the lot, and whether to keep it, lower its price or send it to auction.',
      'What to buy compares the customers who ask for each model with the cars you have.',
      "Filter by Available to see what's ready to show customers today.",
      'CDK keeps the inventory live, so there are no manual updates.',
    ],
  },
  {
    view: 'marketing',
    summary: 'Ad campaigns across Meta, Google, Amazon, Instagram and NEO CONNECT.',
    tips: [
      'Profit shows the cost per car sold. The cheapest leads are not always the ones that buy.',
      'Facebook has its own tab. Check the cost per lead there daily.',
      'A red budget bar means over 90% is spent: add money or pause the campaign.',
    ],
  },
  {
    view: 'ai-assistant',
    summary: 'Ask questions about inventory, leads and performance in plain language.',
    tips: [
      'Ask: "Summarize my hottest leads right now".',
      'Ask: "Which vehicles have been on lot the longest?"',
    ],
  },
  {
    view: 'salesperson',
    summary: 'One card per salesperson: status, sales, conversion and assigned leads.',
    tips: [
      'Filter by status to see who is free to take a customer.',
      'A low conversion rate with many leads means follow-up is the problem.',
    ],
  },
  {
    view: 'team-performance',
    summary: 'Sales and response. Compare people and regions by the metric you choose.',
    tips: [
      "Sort by Sales MTD to see who's behind and needs coaching.",
      'Response shows how long new customers wait for the first reply. The goal is 15 minutes.',
      'Many missed appointments usually mean nobody confirmed them the day before.',
    ],
  },
  {
    view: 'activtrak',
    summary: 'How the team spends its time, from ActivTrak.',
    tips: ['Open a person to see their apps, time breakdown and alerts.'],
  },
  {
    view: 'integrations',
    summary: 'The systems TripAI is connected to: NEO CONNECT, CDK, Amazon Connect, Cox MMR and more.',
    tips: [
      'NEO CONNECT is the core. If it shows Syncing or Disconnected, call support.',
      "CDK feeds your inventory. If it fails, the vehicle list won't update.",
    ],
  },
];

export const dailyTasks: { id: number; task: string; view: View; priority: 'High' | 'Medium' | 'Low' }[] = [
  { id: 9, task: 'Go through your daily round', view: 'round', priority: 'High' },
  { id: 1, task: 'Review overnight leads and revenue', view: 'executive', priority: 'High' },
  { id: 2, task: 'Approve or reject the ads waiting for you', view: 'marketing', priority: 'High' },
  { id: 3, task: "Confirm that today's appointments are staffed", view: 'appointments', priority: 'High' },
  { id: 4, task: 'Flag leads that score over 80 and have no contact yet', view: 'leads', priority: 'High' },
  { id: 5, task: 'Check that no message is older than 2 hours without a reply', view: 'inbox', priority: 'Medium' },
  { id: 6, task: 'See if any salesperson is falling behind', view: 'team-performance', priority: 'Medium' },
  { id: 7, task: 'Check the Facebook cost per lead: act if it is over $150', view: 'marketing', priority: 'Medium' },
  { id: 8, task: 'Confirm that NEO CONNECT and CDK are connected', view: 'integrations', priority: 'Low' },
];

export const mobileTips = [
  'Add the app to your home screen to open it like any other app.',
  'The bottom bar takes you to the screens you use the most.',
  'The live demo shows the full customer journey. It is useful to share with the president.',
];
