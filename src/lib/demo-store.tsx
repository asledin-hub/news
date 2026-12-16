"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";

export type DemoUser = { id: string; name: string; email: string };
export type DemoSource = {
  id: string;
  name: string;
  feedUrl: string;
  siteUrl: string | null;
  category: CategorySlug;
  enabled: boolean;
  lastSyncedAt: string | null;
  lastError: string | null;
  articleCount: number;
  latestArticleAt: string | null;
};
export type DemoArticle = {
  id: string;
  title: string;
  summary: string;
  content: string | null;
  link: string;
  author: string | null;
  imageUrl: string | null;
  category: CategorySlug;
  publishedAt: string;
  sourceId: string;
  sourceName: string;
  sourceSiteUrl: string | null;
  saved: boolean;
};

type StoreState = { user: DemoUser; sources: DemoSource[]; articles: DemoArticle[] };

type DemoStore = {
  ready: boolean;
  user: DemoUser;
  sources: DemoSource[];
  articles: DemoArticle[];
  savedCount: number;
  toggleSaved: (id: string) => boolean;
  addSource: (input: { name: string; feedUrl: string; siteUrl?: string; category: CategorySlug }) => { ok: true } | { ok: false; error: string };
  removeSource: (id: string) => void;
  setSourceEnabled: (id: string, enabled: boolean) => void;
  refreshAll: () => { inserted: number; sources: number; errors: { source: string; message: string }[] };
  refreshSource: (id: string) => { inserted: number; sources: number; errors: { source: string; message: string }[] };
  updateProfile: (input: { name: string; email: string }) => void;
  resetDemo: () => void;
};

const KEY = "newsroom-demo-v1";
const DEMO_USER: DemoUser = { id: "demo-user", name: "Ada Lovelace", email: "demo@newsdesk.app" };

function uid() { return (globalThis.crypto?.randomUUID?.() ?? `id_${Math.random().toString(36).slice(2)}${Date.now()}`); }
function isoHoursAgo(h: number) { return new Date(Date.now() - h * 3600_000).toISOString(); }

type SeedStory = { source: string; category: CategorySlug; title: string; summary: string; body: string[]; hoursAgo: number; saved?: boolean };

const SEED_SOURCES: Omit<DemoSource, "articleCount" | "latestArticleAt">[] = [
  { id: "s-npr-politics", name: "NPR Politics", feedUrl: "https://feeds.npr.org/1014/rss.xml", siteUrl: "https://www.npr.org/sections/politics/", category: "politics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-bbc-politics", name: "BBC Politics", feedUrl: "https://feeds.bbci.co.uk/news/politics/rss.xml", siteUrl: "https://www.bbc.com/news/politics", category: "politics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-guardian-politics", name: "The Guardian Politics", feedUrl: "https://www.theguardian.com/politics/rss", siteUrl: "https://www.theguardian.com/politics", category: "politics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-economist", name: "The Economist", feedUrl: "https://www.economist.com/finance-and-economics/rss.xml", siteUrl: "https://www.economist.com/finance-and-economics", category: "economics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-cnbc", name: "CNBC Economy", feedUrl: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258", siteUrl: "https://www.cnbc.com/economy/", category: "economics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-guardian-biz", name: "Guardian Business", feedUrl: "https://www.theguardian.com/uk/business/rss", siteUrl: "https://www.theguardian.com/business", category: "economics", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-longreads", name: "Longreads", feedUrl: "https://longreads.com/feed/", siteUrl: "https://longreads.com", category: "documentary", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-pbs", name: "PBS NewsHour", feedUrl: "https://www.pbs.org/newshour/feeds/rss/headlines", siteUrl: "https://www.pbs.org/newshour/", category: "documentary", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-atlantic", name: "The Atlantic", feedUrl: "https://www.theatlantic.com/feed/all/", siteUrl: "https://www.theatlantic.com", category: "analysis", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-foreign-affairs", name: "Foreign Affairs", feedUrl: "https://www.foreignaffairs.com/rss.xml", siteUrl: "https://www.foreignaffairs.com", category: "analysis", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-conversation", name: "The Conversation", feedUrl: "https://theconversation.com/articles.atom", siteUrl: "https://theconversation.com", category: "analysis", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-bbc-world", name: "BBC World", feedUrl: "https://feeds.bbci.co.uk/news/world/rss.xml", siteUrl: "https://www.bbc.com/news/world", category: "other", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-npr-news", name: "NPR News", feedUrl: "https://feeds.npr.org/1001/rss.xml", siteUrl: "https://www.npr.org/sections/news/", category: "other", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
  { id: "s-aljazeera", name: "Al Jazeera", feedUrl: "https://www.aljazeera.com/xml/rss/all.xml", siteUrl: "https://www.aljazeera.com", category: "other", enabled: true, lastSyncedAt: isoHoursAgo(1), lastError: null },
];

const STORIES: SeedStory[] = [
  { source: "NPR Politics", category: "politics", title: "Coalition talks enter final stretch as budget deadline nears", summary: "Negotiators say a framework is close, but disagreements over local transport funding could still reopen the deal. A vote is expected before the weekend recess.", body: ["Talks resumed early on Tuesday with a narrower list of disputes than a week ago. Officials on both sides described the mood as businesslike, with the remaining gap centered on how much of the transport package is paid for by regional authorities.", "Aides cautioned that nothing is final until the text is published. If an agreement holds, the budget could reach the floor before the recess, giving departments a clearer window for the months ahead."], hoursAgo: 2, saved: true },
  { source: "BBC Politics", category: "politics", title: "Lawmakers weigh a slimmed-down spending package", summary: "A shorter bill would fund core services while deferring several contested programs to a later session. Supporters call it pragmatic; critics say it merely postpones the hard choices.", body: ["The proposal trims several pilot programs and sets aside a smaller contingency reserve than earlier drafts. Its authors argue that a limited package is more likely to pass and less likely to trigger another round of stopgap measures.", "Opposition members say deferring the contested items only adds uncertainty for agencies already planning on tight budgets. The debate is expected to continue through the week."], hoursAgo: 6 },
  { source: "The Guardian Politics", category: "politics", title: "City halls test participatory budgeting to rebuild trust", summary: "Several municipalities are letting residents direct a slice of capital spending. Early results suggest higher turnout and a broader mix of projects than officials expected.", body: ["Residents in participating wards vote on a shortlist of neighborhood improvements, from crossing repairs to community gardens. The sums are modest, but officials say the process changes how people talk to local government.", "Not every experiment has gone smoothly. Some councils are still working out how to reach voters who do not use online platforms, and how to keep the process from favoring well-organized neighborhoods."], hoursAgo: 11, saved: true },
  { source: "NPR Politics", category: "politics", title: "Election boards prepare for a high-turnout autumn", summary: "Officials are recruiting poll workers and expanding early-voting sites. Both parties say they will watch the process closely.", body: ["Election administrators say the biggest challenge is staffing, not equipment. Recruitment drives are targeting students and retirees, with training sessions running through the summer.", "Civil-liberties groups have asked for clearer public information about provisional ballots and post-election audits. Officials say a plain-language guide will be published next month."], hoursAgo: 27 },
  { source: "BBC Politics", category: "politics", title: "Cross-party group pushes for faster transparency rules", summary: "The proposal would shorten disclosure deadlines for ministerial meetings and publish more contract data. Government lawyers are reviewing the details.", body: ["The group spans members from three parties and has gathered support from several former officials. Its central ask is simple: publish meeting records within thirty days rather than the current quarter.", "Ministers have signaled openness to the principle but warned that rushed rules could create new administrative burdens. A committee hearing is scheduled for next week."], hoursAgo: 44 },
  { source: "The Guardian Politics", category: "politics", title: "What the new housing bill changes for renters", summary: "The bill would cap upfront deposits and require clearer notice periods. Landlord groups say some provisions need more detail before they can work in practice.", body: ["Under the draft, deposits would be limited to a set number of weeks' rent and letting agents would have to disclose all fees in a standard format. The government says the aim is to reduce surprise costs at the point of signing.", "Housing advocates welcomed the direction but said enforcement will matter more than the text. Landlord representatives asked for a longer transition period and clearer guidance on shared tenancies."], hoursAgo: 68 },
  { source: "The Economist", category: "economics", title: "Central bank holds rates steady and signals patience", summary: "Policymakers left borrowing costs unchanged and pointed to cooling wage growth. Markets read the statement as a pause rather than a pivot.", body: ["The decision was widely expected, but the accompanying commentary was more closely watched. Officials noted that services inflation remains sticky even as goods prices normalize.", "Investors moved only modestly after the announcement. Economists said the next few inflation prints will decide whether the pause lasts into the autumn."], hoursAgo: 1, saved: true },
  { source: "CNBC Economy", category: "economics", title: "Small manufacturers report a cautious rebound in orders", summary: "A monthly survey shows new orders rising for the first time in four months, though hiring plans remain subdued. Firms cite steadier input costs.", body: ["The improvement is uneven. Producers serving construction and energy reported stronger demand, while consumer-goods makers described a still-cautious customer base.", "Several respondents said they are rebuilding inventories slowly rather than betting on a sharp upturn. That caution is likely to keep capital spending modest in the near term."], hoursAgo: 5 },
  { source: "Guardian Business", category: "economics", title: "Why grocery prices are easing more slowly than headline inflation", summary: "Falling energy costs have pulled the overall index down, but food shelves tell a different story. Retailers point to labor, packaging and weather-related supply shifts.", body: ["Headline inflation has cooled faster than the prices shoppers see at the checkout. Analysts say the gap reflects the different weights in the basket and the slower pass-through of energy savings into food.", "Some chains have begun trimming margins on staple items to protect footfall. Whether that becomes a broader trend will depend on how quickly input costs settle."], hoursAgo: 12, saved: true },
  { source: "The Economist", category: "economics", title: "Trade corridors shift as shipping costs cool", summary: "Freight rates have fallen from their peaks, nudging exporters to revisit routes that were too expensive a year ago. Ports are adjusting schedules accordingly.", body: ["The change is gradual rather than dramatic. Carriers are consolidating some services while reopening others that had been paused during the cost spike.", "For manufacturers, the practical effect is more predictable lead times. Several firms said they are using the breathing room to renegotiate annual contracts."], hoursAgo: 30 },
  { source: "CNBC Economy", category: "economics", title: "Hiring stays resilient in services while tech trims back", summary: "Payroll data shows steady demand in health care and hospitality, offset by slower hiring at larger technology firms. Wage growth is moderating.", body: ["The mix matters more than the headline. Service-sector employers continue to report shortages in specific roles, while white-collar hiring has become more selective.", "Economists said the pattern is consistent with a labor market that is cooling without cracking. They will be watching quit rates and hours worked for signs of further softening."], hoursAgo: 50 },
  { source: "Guardian Business", category: "economics", title: "The quiet rise of the four-day week in mid-sized firms", summary: "More companies are testing shorter schedules without cutting pay. Results are mixed but encouraging, with retention gains offset by scheduling complexity.", body: ["Firms that have tried it say the hardest part is not the extra day off but redesigning workflows so client coverage does not slip. Several have staggered schedules across teams.", "Employees report lower burnout and fewer sick days. Managers caution that the model suits some roles far better than others, especially where demand is unpredictable."], hoursAgo: 88 },
  { source: "Longreads", category: "documentary", title: "The last lighthouse keepers of the northern coast", summary: "Automation has closed most of the old stations, but a handful of keepers remain. A photographer spent a season documenting their routines and the weather that shapes them.", body: ["The work is part maintenance, part observation. Keepers log visibility, check equipment and, increasingly, help researchers track bird migrations along the cliffs. The job has changed, but the rhythm has not.", "Their stories are less about solitude than about continuity. Many grew up nearby; a few are the third generation in their family to hold the post."], hoursAgo: 4, saved: true },
  { source: "PBS NewsHour", category: "documentary", title: "Inside a neighborhood that rebuilt itself after the floods", summary: "Two years after the water receded, residents are still piecing together housing and insurance claims. What held the community together was a shared list of priorities.", body: ["The rebuilding effort began with a church basement meeting and a whiteboard. Residents ranked repairs by need rather than by who spoke loudest, an approach that surprised outside planners.", "Progress is visible but uneven. Some blocks are back; others still wait on permits. The neighborhood's answer has been to keep the list public and update it every month."], hoursAgo: 9 },
  { source: "Longreads", category: "documentary", title: "A year with the volunteers mapping a disappearing glacier", summary: "Scientists and local guides are measuring the ice with drones and old-fashioned stakes. The record they are building is as much for the valley's memory as for the models.", body: ["Every few weeks the team hikes to fixed points and records the depth. The instruments are modest, but the consistency of the observations is what gives them value.", "For the guides, the project is a way to make an abstract debate concrete. They now lead walks that end at the markers, where visitors can see the change for themselves."], hoursAgo: 33 },
  { source: "PBS NewsHour", category: "documentary", title: "The archive that kept a city's memory alive", summary: "When a fire damaged the municipal records office, librarians and volunteers improvised a rescue. Their improvised drying rooms became a model for other cities.", body: ["The first priority was paper that had absorbed water. Volunteers layered documents between absorbent sheets and rotated them by hand, working in shifts around the clock.", "What began as an emergency response has turned into a permanent preservation unit. The archive now runs workshops on disaster planning for small institutions."], hoursAgo: 58 },
  { source: "Longreads", category: "documentary", title: "Following the night shift at a 24-hour bakery", summary: "While the city sleeps, a small team turns flour, water and patience into the morning's bread. The rhythm of the work has barely changed in decades.", body: ["The night begins with mixing and ends with the first deliveries. In between there is a lot of waiting, which the bakers fill with small tasks and conversation.", "They talk about the trade as a craft first and a business second. The margins are thin, but the line at the counter tells them they are doing something right."], hoursAgo: 96 },
  { source: "PBS NewsHour", category: "documentary", title: "How one school turned a vacant lot into a community farm", summary: "Students designed the beds, chose the crops and now run a small market on Fridays. Teachers say the garden has changed how the school talks about science and food.", body: ["The project started as a science elective and grew into something closer to a small enterprise. Older students mentor younger ones, and the harvest goes to a subsidized produce stand.", "The principal credits the staff who kept it going through the slow first year. The garden is now written into the school calendar rather than treated as an extra."], hoursAgo: 120 },
  { source: "Foreign Affairs", category: "analysis", title: "The new geopolitics of critical minerals", summary: "Supply chains for the materials behind batteries and chips are being redrawn. The competition is less about deposits than about processing capacity and long-term contracts.", body: ["Governments are offering incentives for refining and recycling, hoping to reduce exposure to a small number of suppliers. But building that capacity takes time, capital and skilled labor.", "The result is a patchwork of bilateral deals rather than a single global market. How those deals are governed will shape both prices and the pace of the energy transition."], hoursAgo: 3, saved: true },
  { source: "The Atlantic", category: "analysis", title: "Why swing voters are less swingy than they look", summary: "The voters who decide close elections are often not ideological moderates but people with weak partisan attachments and low trust in institutions. That changes how campaigns should talk to them.", body: ["Survey data suggests the group is small and heterogeneous. Some are disengaged; others follow politics closely but distrust both parties. Treating them as a single bloc can mislead strategists.", "What moves them is less a grand vision than proof that government can handle everyday problems. That makes local performance a national issue."], hoursAgo: 22 },
  { source: "Foreign Affairs", category: "analysis", title: "What the debt ceiling debate really reveals", summary: "The recurring standoff is often described as a failure of budgeting. It is also a symptom of deeper disagreement about what the state should be expected to do.", body: ["Both sides use the deadline to press priorities that they struggle to advance through the normal appropriations process. The uncertainty is costly, but it also concentrates attention.", "A durable fix would require either clearer fiscal rules or a different political equilibrium. Neither is imminent, which is why the pattern keeps returning."], hoursAgo: 47 },
  { source: "The Conversation", category: "analysis", title: "The case for slower, smaller local newsrooms", summary: "National outlets cannot replace the daily reporting that holds local institutions accountable. A handful of experiments suggest a leaner, more cooperative model can work.", body: ["The most promising projects share resources across outlets and focus on beats rather than volume. They publish less, but the reporting is harder to find elsewhere.", "The financial model is still fragile. Foundations and memberships help, but they do not fully substitute for advertising revenue that has disappeared."], hoursAgo: 72 },
  { source: "The Atlantic", category: "analysis", title: "How algorithms are reshaping public debate", summary: "Recommendation systems do not simply reflect public opinion; they shape which arguments get seen. The policy debate is catching up with the research.", body: ["Thirty seconds of analysis can tell you what a platform incentivizes. It cannot tell you how those incentives interact with the habits people bring to it.", "Researchers are now running large-scale experiments instead of relying on correlations. The early findings suggest that small design changes can shift the tone of conversation."], hoursAgo: 105 },
  { source: "The Conversation", category: "analysis", title: "Rethinking the economics of care work", summary: "Care is essential, labor-intensive and chronically undervalued. New research argues that the problem is not productivity but how the work is priced and organized.", body: ["The sector employs millions yet struggles with retention. Wages are low relative to the skill and responsibility involved, and scheduling is often unpredictable.", "Policy experiments in several countries point to a common lesson: pay and working conditions move together. Improving one without the other rarely solves the shortage."], hoursAgo: 140 },
  { source: "BBC World", category: "other", title: "Wildfires force evacuations across three provinces", summary: "Dry winds and high temperatures have pushed several blazes toward populated areas. Emergency services say the next 48 hours are critical.", body: ["Evacuation centers have opened in schools and sports halls. Officials are asking residents to prepare go-bags and keep phones charged as conditions shift.", "Firefighters are being supported by aircraft and teams from neighboring regions. No serious injuries have been reported so far."], hoursAgo: 1.5 },
  { source: "NPR News", category: "other", title: "A rare comet will be visible to the naked eye this weekend", summary: "Astronomers say the comet will be brightest just after sunset, away from city lights. Binoculars will help, but they are not required.", body: ["The comet is making a long-orbit pass and will not return for thousands of years. Its tail should be visible in dark skies as a faint smudge near the western horizon.", "Observers should find a spot with an unobstructed view and let their eyes adjust for at least twenty minutes. A simple star chart app can help locate it."], hoursAgo: 7, saved: true },
  { source: "Al Jazeera", category: "other", title: "Mediterranean cities brace for another heatwave", summary: "Temperatures are forecast to climb above seasonal norms for a second week. Authorities are opening cooling centers and adjusting work hours for outdoor crews.", body: ["Health officials are urging residents to check on older neighbors and to avoid the hottest part of the day. Water stations have been set up in central squares.", "The prolonged heat is putting pressure on the power grid. Utilities say they have reserve capacity but are asking households to reduce non-essential use during peak hours."], hoursAgo: 14 },
  { source: "BBC World", category: "other", title: "New rail link cuts cross-border travel to under three hours", summary: "The route connects two regional capitals that were previously served by a slow, indirect line. Officials expect it to ease pressure on short-haul flights.", body: ["The first trains carried a mix of commuters, students and curious travelers. Ticket prices are being held at a promotional rate for the opening months.", "Business groups hope the link will strengthen ties between the two regions. Environmental campaigners point to the service as an example for other short routes."], hoursAgo: 38 },
  { source: "NPR News", category: "other", title: "Researchers map a hidden coral reef the size of a city", summary: "A survey using sonar and underwater cameras found a deep reef system that had been missed by earlier studies. The team says it is in unusually good condition.", body: ["The reef sits below the depth regularly visited by divers, which may explain why it went unnoticed. Scientists recorded a wide variety of fish and coral forms.", "The findings add to evidence that deeper reefs can serve as refuges during marine heatwaves. The team is calling for careful management before any commercial interest develops."], hoursAgo: 60 },
  { source: "Al Jazeera", category: "other", title: "Aid convoys resume after a fragile ceasefire", summary: "Trucks carrying food and medical supplies crossed the border for the first time in weeks. Relief agencies say the pause must last to reach the most vulnerable.", body: ["The convoy was smaller than planned, and distribution is expected to take several days. Aid workers described damaged roads and overwhelmed clinics along the route.", "Negotiators are trying to extend the ceasefire beyond its initial window. Meanwhile, families are returning to neighborhoods they fled, often to find little left."], hoursAgo: 82 },
];

function buildSeed(): StoreState {
  const byName = new Map(SEED_SOURCES.map((s) => [s.name, s]));
  const articles: DemoArticle[] = STORIES.map((story, i) => {
    const src = byName.get(story.source)!;
    return {
      id: `a-${i + 1}`,
      title: story.title,
      summary: story.summary,
      content: story.body.join("\n\n"),
      link: src.siteUrl || src.feedUrl,
      author: src.name,
      imageUrl: null,
      category: story.category,
      publishedAt: isoHoursAgo(story.hoursAgo),
      sourceId: src.id,
      sourceName: src.name,
      sourceSiteUrl: src.siteUrl,
      saved: !!story.saved,
    };
  }).sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  const sources: DemoSource[] = SEED_SOURCES.map((s) => {
    const list = articles.filter((a) => a.sourceId === s.id);
    return {
      ...s,
      articleCount: list.length,
      latestArticleAt: list[0]?.publishedAt ?? null,
    };
  });
  return { user: DEMO_USER, sources, articles };
}

function load(): StoreState {
  if (typeof window === "undefined") return buildSeed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return buildSeed();
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed?.user || !Array.isArray(parsed.sources) || !Array.isArray(parsed.articles)) return buildSeed();
    return parsed;
  } catch { return buildSeed(); }
}

const Ctx = createContext<DemoStore | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(buildSeed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, ready]);

  const value = useMemo<DemoStore>(() => ({
    ready,
    user: state.user,
    sources: state.sources,
    articles: state.articles,
    savedCount: state.articles.filter((a) => a.saved).length,
    toggleSaved(id) {
      let nextSaved = false;
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => {
          if (a.id !== id) return a;
          nextSaved = !a.saved;
          return { ...a, saved: nextSaved };
        }),
      }));
      return nextSaved;
    },
    addSource(input) {
      const name = input.name.trim();
      const feedUrl = input.feedUrl.trim();
      if (name.length < 2) return { ok: false, error: "Source name is required." };
      if (!/^https?:\/\//i.test(feedUrl)) return { ok: false, error: "A valid feed URL is required." };
      if (state.sources.some((s) => s.feedUrl.toLowerCase() === feedUrl.toLowerCase())) {
        return { ok: false, error: "This feed URL already exists." };
      }
      const source: DemoSource = {
        id: uid(),
        name,
        feedUrl,
        siteUrl: input.siteUrl?.trim() || null,
        category: input.category,
        enabled: true,
        lastSyncedAt: new Date().toISOString(),
        lastError: null,
        articleCount: 0,
        latestArticleAt: null,
      };
      setState((prev) => ({ ...prev, sources: [source, ...prev.sources] }));
      return { ok: true };
    },
    removeSource(id) {
      setState((prev) => ({
        ...prev,
        sources: prev.sources.filter((s) => s.id !== id),
        articles: prev.articles.filter((a) => a.sourceId !== id),
      }));
    },
    setSourceEnabled(id, enabled) {
      setState((prev) => ({ ...prev, sources: prev.sources.map((s) => (s.id === id ? { ...s, enabled } : s)) }));
    },
    refreshAll() {
      const enabled = state.sources.filter((s) => s.enabled);
      const now = new Date().toISOString();
      setState((prev) => ({ ...prev, sources: prev.sources.map((s) => (s.enabled ? { ...s, lastSyncedAt: now, lastError: null } : s)) }));
      return { inserted: 0, sources: enabled.length, errors: [] };
    },
    refreshSource(id) {
      const s = state.sources.find((x) => x.id === id);
      if (!s) return { inserted: 0, sources: 0, errors: [{ source: "Source", message: "Not found." }] };
      setState((prev) => ({ ...prev, sources: prev.sources.map((x) => (x.id === id ? { ...x, lastSyncedAt: new Date().toISOString(), lastError: null } : x)) }));
      return { inserted: 0, sources: 1, errors: [] };
    },
    updateProfile(input) {
      const name = input.name.trim() || DEMO_USER.name;
      const email = input.email.trim() || DEMO_USER.email;
      setState((prev) => ({ ...prev, user: { ...prev.user, name, email } }));
    },
    resetDemo() {
      const fresh = buildSeed();
      setState(fresh);
      try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch {}
    },
  }), [state, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used within DemoProvider");
  return ctx;
}

export function useDemoArticle(id: string) {
  const { articles } = useDemo();
  return articles.find((a) => a.id === id) ?? null;
}
