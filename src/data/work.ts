// Work content: every project shown at joshuasol.com/work.
// Screenshots live in src/assets/work/<slug>.png (hero), <slug>-2.png (a later section),
// <slug>-m.png (mobile, 390 wide) and <slug>-full.png (top of the full page, for the hover preview).
import type { ImageMetadata } from 'astro';

const shots = import.meta.glob<{ default: ImageMetadata }>('../assets/work/*.png', { eager: true });
const shot = (name: string) => shots[`../assets/work/${name}.png`]?.default;

export type Project = {
  slug: string;
  name: string;
  url: string;
  host: string;
  color: string;
  ink?: string; // text colour on the bar, when the bar colour is dark
  line: string; // one line on the card and under the name
  tag: string;
  stack: string;
  headline: string;
  about: [string, string][];
  img: ImageMetadata;
  second?: ImageMetadata;
  mobile: ImageMetadata;
  full: ImageMetadata;
  film?: Film; // a launch film, shown under "About the project" (files in public/work/)
};

export type Film = { src: string; poster: string; w: number; h: number; title: string; note: string };

type Draft = Omit<Project, 'host' | 'img' | 'second' | 'mobile' | 'full'>;

const drafts: Draft[] = [
  {
    slug: '404', name: '404', url: 'https://404.joshuasol.com', color: 'var(--cob)', ink: '#fff',
    line: 'An encrypted chat for two that deletes itself. Set the timers once, share one link.',
    tag: 'END-TO-END ENCRYPTED', stack: 'Preact, Hono, Cloudflare Workers, Durable Objects, D1 and WebCrypto',
    headline: 'A conversation with an expiry date.',
    about: [
      ['The problem', "Most chat apps keep everything forever, on your phone and on someone else's server. Some conversations should end when they're done, for both people, with nothing left to recover."],
      ['What it does', "You set two timers when you start a chat: how long the chat lasts, and how long each message stays once it's sent. You share one link with one other person, and both phones show a six-digit code you compare to check nobody is in the middle. When a timer runs out, or either of you ends the chat, it's gone for both of you."],
      ['What I did', 'Designed and built it end to end, encryption included. Keys are made on each phone with X25519, HKDF and AES-GCM through WebCrypto, so the server only ever relays and stores ciphertext. It installs as an app, and its notifications say a message arrived without saying who sent it or what it says. I also made the launch film below, in code.'],
    ],
    film: { src: '/work/404-film.mp4', poster: '/work/404-film.jpg', w: 1080, h: 1350, title: 'The launch film.', note: 'Every screen in it is drawn from the real app. Made in code with three.js, cut to an original track.' },
  },
  {
    slug: 'glass-trips', name: 'Glass Trips', url: 'https://glass-trips.joshuasol.com', color: 'var(--cyan)',
    line: 'Find and book a stay anywhere, through glass that bends the photo behind it.',
    tag: 'TRAVEL BOOKING', stack: 'Next.js on vinext, Cloudflare Workers, D1, LiteAPI and WebGL2',
    headline: 'Booking a stay should feel like the trip.',
    about: [
      ['The problem', 'Most booking sites look like a spreadsheet of hotels. Choosing where to stay should feel more like choosing where you want to wake up.'],
      ['What it does', "Search any city, compare stays with live rates and photos, and book. You can also describe the trip you want and let the AI search for you. Every booking gets its own page where you can look it up or cancel it. Payments are in test mode for now, so bookings aren't real yet."],
      ['What I did', 'Designed and built it. The controls are real refracting glass drawn in WebGL2 over the photos. Bookings run through LiteAPI, with the records, confirmation emails and rate limits on Cloudflare.'],
    ],
  },
  {
    slug: 'cube', name: 'joshuasol cube', url: 'https://cube.joshuasol.com', color: 'var(--org)',
    line: 'A one-page speedcube store. Scroll, and the 3×3 takes itself apart and solves itself.',
    tag: '3D STORE', stack: 'Next.js, three.js (React Three Fiber), Lenis and Blender',
    headline: 'A cube store you scroll through like a film.',
    about: [
      ['The problem', 'A speedcube looks like every other speedcube in a product photo. What sells one is how it moves and how it feels, and a flat grid of pictures shows neither.'],
      ['What it does', "As you scroll, the 3×3 lifts out of its box, breaks into its 26 pieces, solves itself, joins the rest of the range of eight puzzles, swaps finishes and lands on a desk. Then you pick a puzzle and a finish and add it to the bag. Orders aren't open yet."],
      ['What I did', 'Designed and built the store, and made every model and still in Blender. With reduced motion or no WebGL, the page falls back to rendered stills.'],
    ],
  },
  {
    slug: 'tender', name: 'Tender', url: 'https://tender.joshuasol.com', color: 'var(--mus)',
    line: 'Turn a client brief into a scoped quote, with a timeline and a client-ready PDF.',
    tag: 'BRIEF → QUOTE', stack: 'Next.js, GSAP and Lenis',
    headline: 'From a messy brief to a quote you can send.',
    about: [
      ['The problem', 'Freelancers and small agencies lose hours turning a loose client request into a quote they can send. The scope ends up vague, and vague scope is where projects go wrong.'],
      ['What it does', "You paste the brief as the client wrote it. Tender gives back a scoped quote: line items by discipline, a timeline, and a list of what isn't included. You change the prices, then download a PDF for the client."],
      ['What I did', 'Designed and built it end to end. I drew three directions on a canvas, put them side by side, then built the one that won at desktop and mobile sizes.'],
    ],
  },
  {
    slug: 'quiz-rally', name: 'Quiz Rally', url: 'https://quiz-rally.joshuasol.com', color: 'var(--cyan)',
    line: 'A live team trivia race for friends. Pick a lane, answer fast, pull together.',
    tag: 'REAL-TIME MULTIPLAYER', stack: 'Cloudflare Workers, Durable Objects and WebSockets',
    headline: 'Trivia night, where every team races at once.',
    about: [
      ['The problem', 'Most quiz apps are played alone, or one person reads the questions while everyone else waits. I wanted a game a group plays together, live.'],
      ['What it does', "Friends join a room, split into teams and race down lanes by answering questions. Every answer moves your team forward on everyone's screen at the same moment. The bank holds about 1,500 questions."],
      ['What I did', "Built the game and its real-time server. Each room runs in its own Durable Object, which keeps every player's screen in sync over WebSockets."],
    ],
  },
  {
    slug: 'trimfile', name: 'Trimfile', url: 'https://trimfile.joshuasol.com', color: 'var(--pink)',
    line: 'Get your PDF under the upload limit. Your file never leaves your device.',
    tag: 'RUNS IN YOUR BROWSER', stack: 'Vite, pdf-lib, PDF.js and GSAP',
    headline: 'Shrink a PDF without uploading it anywhere.',
    about: [
      ['The problem', 'Job portals and official forms cap uploads at a few megabytes, and most PDF compressors want your file on their server first.'],
      ['What it does', 'Pick a PDF and the size it has to fit under. Trimfile compresses it on your device and shows the size before and after.'],
      ['What I did', "Built the compressor and the site. The work happens in the browser with pdf-lib and PDF.js, so there's no server to send files to."],
    ],
  },
  {
    slug: 'layerbase', name: 'Layerbase', url: 'https://layerbase.joshuasol.com', color: 'var(--org)',
    line: 'A home for your design system: tokens and components, reviewed and synced to code.',
    tag: 'DESIGN SYSTEMS', stack: 'Vite, GSAP and Cloudflare Workers',
    headline: 'One place for the design system, synced to the code.',
    about: [
      ['The problem', 'Design systems drift. Tokens live in one tool, components in another, and the code falls behind both.'],
      ['What it does', 'Layerbase keeps tokens and components in one place. You edit them visually, review each change before it lands, and sync the result to your code and your AI agents.'],
      ['What I did', 'Designed and built the product site.'],
    ],
  },
  {
    slug: 'klaup', name: 'Klaup', url: 'https://klaup-next.vercel.app', color: 'var(--cyan)',
    line: 'Turn a bio link into a storefront, a community and a checkout.',
    tag: 'CREATOR COMMERCE', stack: 'Next.js, Tailwind CSS and three.js',
    headline: 'One link that sells, gates and pays out.',
    about: [
      ['The problem', 'Creators juggle a link-in-bio page, a shop, a community tool and a payment app, each with its own fees and logins.'],
      ['What it does', 'Klaup puts all of it behind one link: products to sell, members-only content, and a checkout that pays the creator.'],
      ['What I did', 'Built the landing page from the design handoff, including the 3D globe in the hero, made with three.js.'],
    ],
  },
  {
    slug: 'johairess', name: "JO's Hairess", url: 'https://www.johairess.store', color: 'var(--pink)',
    line: 'An online hair and wig shop, with a dashboard the owner uses to update the catalogue.',
    tag: 'SHOP + OWNER ADMIN', stack: 'Next.js, GSAP and Lenis',
    headline: 'A wig shop the owner can update without a developer.',
    about: [
      ['The problem', 'Customers needed one place to browse the wigs and order, and the owner needed to change products, prices and sales without asking a developer.'],
      ['What it does', 'The storefront shows the catalogue, the current sale and how to order. The owner signs in to a separate admin to add products, change prices and run promotions.'],
      ['What I did', 'Designed and built both: the storefront and the admin it reads from.'],
    ],
  },
  {
    slug: 'unixfashionhub', name: 'Unix Fashion Hub', url: 'https://unixfashionhub.shop', color: 'var(--mus)',
    line: 'A thrift clothing shop with WhatsApp ordering and an owner admin.',
    tag: 'SHOP + OWNER ADMIN', stack: 'vinext, Cloudflare Workers and D1',
    headline: 'One-of-a-kind thrift finds, ordered on WhatsApp.',
    about: [
      ['The problem', "Every thrift piece is one of a kind, so the shop has to show what's in stock right now and stop selling a piece the moment it's gone."],
      ['What it does', 'Shoppers browse tops, gowns, skirts and bags, then order on WhatsApp. The owner adds new pieces and marks them sold from an admin on the same site.'],
      ['What I did', 'Designed and built the shop and the admin. Both run on one Cloudflare Worker with a D1 database, on the free plan.'],
    ],
  },
  {
    slug: 'crea8bysarz', name: 'Crea8bySarz', url: 'https://crea8bysarz.com', color: 'var(--cyan)',
    line: 'A design and print studio. Request a quote, get a price, a proof and an invoice.',
    tag: 'QUOTE REQUESTS', stack: 'Next.js, Tailwind CSS and Neon Postgres',
    headline: 'From a quote request to a printed job.',
    about: [
      ['The problem', 'A print studio answers the same questions all day: what size, how many, how much, and when.'],
      ['What it does', 'Customers choose what they need, from business cards to banners and signage, and send a quote request. The studio replies with a price, a proof and an invoice.'],
      ['What I did', 'Designed and built the site and its quote request flow, which saves every request to a Postgres database.'],
    ],
  },
  {
    slug: 'ember-and-ash', name: 'Ember & Ash', url: 'https://ember-and-ash.joshuasol.workers.dev', color: 'var(--org)',
    line: 'A specialty coffee roaster. Every coffee is sold with its roast curve.',
    tag: 'SHOP', stack: 'Astro',
    headline: 'Coffee sold with the curve it was roasted on.',
    about: [
      ['The problem', "Specialty coffee buyers want to know how a coffee was roasted, not only where it's from."],
      ['What it does', 'Each coffee has its origin, tasting notes and the curve from its roast, drawn as a chart.'],
      ['What I did', 'Designed and built the site, including the roast curve charts.'],
    ],
  },
  {
    slug: 'synquanta', name: 'Synquanta', url: 'https://synquanta.com', color: 'var(--cob)', ink: '#fff',
    line: 'The product studio I co-founded. Web and mobile products, first sketch to launch.',
    tag: 'COMPANY SITE', stack: 'React, Vite, GSAP and Tailwind CSS',
    headline: 'Research first, then build.',
    about: [
      ['The company', 'Synquanta is a web and mobile product studio. It researches with founders and teams before it builds, then takes the product through to launch.'],
      ['What the site does', 'Explains how Synquanta works, shows its work and gets new projects started.'],
      ['What I did', 'Co-founded the company and built the website.'],
    ],
  },
  {
    slug: 'tgtracker', name: 'tgtracker', url: 'https://tgtracker-nu.vercel.app', color: 'var(--chip)',
    line: 'See which Meta ads bring people into your Telegram bot.',
    tag: 'TELEGRAM + META ADS', stack: 'Next.js, Neon Postgres, Clerk and the Meta Conversions API',
    headline: 'Know which ad filled your Telegram bot.',
    about: [
      ['The problem', "Meta can't see what happens inside Telegram, so ads that send people to a bot look like they bring in nobody."],
      ['What it does', 'Each ad gets a tracked link. When someone starts your bot from it, tgtracker sends a Lead event to Meta from the server, so the right ad gets the credit.'],
      ['What I did', 'Built it end to end: the tracked links, the bot hook, the Conversions API calls and the dashboard.'],
    ],
  },
  {
    slug: 'onlinetuition', name: 'Online Tuition', url: 'https://www.onlinetuitionltd.com', color: 'var(--pink)',
    line: 'GCSE and A-Level tutoring with live classes and progress tracking.',
    tag: 'EDUCATION', stack: 'Next.js',
    headline: 'Tutoring that starts with the right subject.',
    about: [
      ['The problem', 'Parents looking for GCSE and A-Level help want to see the subjects, the tutors and how classes work before they sign up.'],
      ['What it does', 'Lists every subject, explains the live online classes and progress tracking, and takes sign-ups.'],
      ['What I did', 'Built the website.'],
    ],
  },
];

export const projects: Project[] = drafts.map((d) => {
  const img = shot(d.slug);
  const mobile = shot(`${d.slug}-m`);
  const full = shot(`${d.slug}-full`);
  if (!img || !mobile || !full) throw new Error(`Missing screenshots for ${d.slug}`);
  return { ...d, host: d.url.replace(/^https:\/\//, ''), img, mobile, full, second: shot(`${d.slug}-2`) };
});

export const archive = [
  { name: 'Cafe King', url: 'https://cafe-king.vercel.app', line: 'A food ordering landing page with search.', img: shot('cafe-king')! },
  { name: 'GDG DevFest', url: 'https://gdg-benin.vercel.app', line: 'Event site for a developer community festival.', img: shot('gdg-benin')! },
  { name: 'Synqit', url: 'https://synqit.vercel.app', line: 'Landing page for a web3 collaboration platform.', img: shot('synqit')! },
].map((a) => ({ ...a, host: a.url.replace(/^https:\/\//, '') }));

export const SITE = 'https://joshuasol.com';
export const LINKS = {
  github: 'https://github.com/skynette',
  linkedin: 'https://www.linkedin.com/in/joshua-hassan-01b443179/',
  x: 'https://x.com/cut3josh',
  devto: 'https://dev.to/joshthecodingaddict',
};
