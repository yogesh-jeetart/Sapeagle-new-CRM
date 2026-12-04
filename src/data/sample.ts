/**
 * Demo data for Dealvane (referenced from src/content.ts as `sampleData`).
 *
 * Every person, company, deal and number here is fictional. Phone numbers
 * use the 555-01xx range and every domain ends in `.example`.
 *
 * Dates are relative ("daysAgo", "closeInDays"), so src/data/seed.ts can
 * place them around today: the demo never looks stale and the same data
 * appears on every load. References use keys (company key, contact key).
 *
 * Team members are referenced by index in `team` (0 = the signed-in user).
 * Deal stages, categories, task types and note statuses must match the
 * `value`s in `crm` (src/content.ts).
 */

export type SampleTeamMember = {
  first: string;
  last: string;
  email: string;
  role: string;
  administrator?: boolean;
};

export type SampleCompany = {
  key: string;
  name: string;
  sector: string;
  size: 1 | 10 | 50 | 250 | 500;
  city: string;
  state: string;
  zip: string;
  address: string;
  areaCode: string;
  domain: string;
  revenue: string;
  owner: number;
  addedDaysAgo: number;
  description: string;
  /** Simple SVG glyph logo (see src/components/brand/CompanyLogo.tsx); omit for a letter mark. */
  glyph?: "wave" | "peak" | "hex" | "drop" | "kite" | "arch" | "bars" | "sun" | "orbit" | "leaf";
  /** Logo colour. */
  color: string;
};

export type SampleContact = {
  key: string;
  first: string;
  last: string;
  title: string;
  company: string;
  gender: "male" | "female" | "nonbinary";
  status: "cold" | "warm" | "hot" | "in-contract";
  tags: string[];
  owner: number;
  /** 1-based index into `images.avatars` in content.ts. */
  portrait?: number;
  addedDaysAgo: number;
  lastSeenDaysAgo: number;
  newsletter?: boolean;
  background: string;
};

export type SampleDeal = {
  key: string;
  name: string;
  company: string;
  contacts: string[];
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  amount: number;
  category: "new-business" | "expansion" | "renewal" | "services";
  owner: number;
  createdDaysAgo: number;
  /** Open deals: expected close, in days from today (negative = overdue). */
  closeInDays?: number;
  /**
   * Won/lost deals: when they closed. monthsAgo 0 = this month; `at` is how far
   * into that month (0–1). For the current month it is a fraction of the days
   * elapsed so far, so wins always land before "now".
   */
  closed?: { monthsAgo: number; at: number };
  /** Closed deals older than ~5 weeks are archived off the board. */
  archived?: boolean;
  description: string;
};

export type SampleNote = {
  daysAgo: number;
  owner: number;
  text: string;
  /** Contact notes only: the contact's temperature after this note. */
  status?: SampleContact["status"];
};

export type SampleTask = {
  contact: string;
  type: "call" | "email" | "meeting" | "demo" | "follow-up" | "proposal" | "none";
  text: string;
  /** Days from today (negative = overdue). */
  dueInDays: number;
  owner: number;
  /** Completed this many days ago. */
  doneDaysAgo?: number;
};

/* ── Team (index 0 is the signed-in demo user) ───────────────────── */

const team: SampleTeamMember[] = [
  { first: "Nadia", last: "Brennan", email: "nadia@tidewell.example", role: "Head of Sales", administrator: true },
  { first: "Theo", last: "Marsh", email: "theo@tidewell.example", role: "Account Executive" },
  { first: "Priya", last: "Raman", email: "priya@tidewell.example", role: "Account Executive" },
  { first: "Diego", last: "Alvarez", email: "diego@tidewell.example", role: "Sales Development" },
  { first: "Grace", last: "Holloway", email: "grace@tidewell.example", role: "Customer Success" },
];

/* ── Tags ────────────────────────────────────────────────────────── */

const tags = [
  { key: "decision-maker", name: "Decision maker", color: "#DCEDE8" },
  { key: "champion", name: "Champion", color: "#FBE7C6" },
  { key: "budget-holder", name: "Budget holder", color: "#E8E2D5" },
  { key: "technical-buyer", name: "Technical buyer", color: "#D7E6F0" },
  { key: "referral", name: "Referral", color: "#F2DCD3" },
  { key: "event-lead", name: "Met at event", color: "#E9DFF0" },
];

/* ── Companies ───────────────────────────────────────────────────── */

const companies: SampleCompany[] = [
  { key: "brightwater", name: "Brightwater Logistics", sector: "logistics", size: 250, city: "Portland", state: "OR", zip: "97209", address: "1200 NW Harbor Way", areaCode: "503", domain: "brightwater-logistics.example", revenue: "$48M", owner: 0, addedDaysAgo: 214, glyph: "wave", color: "#0F766E", description: "Regional freight and last-mile delivery across the Pacific Northwest, with four depots and 180 drivers." },
  { key: "cedarstone", name: "Cedar & Stone Architects", sector: "professional-services", size: 50, city: "Denver", state: "CO", zip: "80202", address: "88 Larimer Street, Suite 400", areaCode: "303", domain: "cedarandstone.example", revenue: "$9M", owner: 1, addedDaysAgo: 96, color: "#8A6A4B", description: "Architecture studio focused on schools, libraries and civic buildings in the Mountain West." },
  { key: "halvorsen", name: "Halvorsen Marine Supply", sector: "wholesale", size: 50, city: "Seattle", state: "WA", zip: "98119", address: "2450 Dockside Avenue W", areaCode: "206", domain: "halvorsen-marine.example", revenue: "$14M", owner: 2, addedDaysAgo: 71, color: "#2F5D8A", description: "Family-owned distributor of marine hardware and safety gear for commercial fleets." },
  { key: "larkspur", name: "Larkspur Health Clinics", sector: "healthcare", size: 250, city: "Austin", state: "TX", zip: "78701", address: "500 Congress Avenue", areaCode: "512", domain: "larkspurhealth.example", revenue: "$62M", owner: 0, addedDaysAgo: 188, glyph: "leaf", color: "#5B8C51", description: "Network of six primary-care clinics across central Texas, expanding to two more sites next year." },
  { key: "quarrylane", name: "Quarry Lane Builders", sector: "construction", size: 50, city: "Boise", state: "ID", zip: "83702", address: "740 W Front Street", areaCode: "208", domain: "quarrylane.example", revenue: "$21M", owner: 3, addedDaysAgo: 142, glyph: "peak", color: "#7A6F63", description: "Commercial general contractor building offices, clinics and light-industrial sites." },
  { key: "ostrava", name: "Ostrava Foods", sector: "food-beverage", size: 500, city: "Chicago", state: "IL", zip: "60607", address: "1600 W Fulton Market", areaCode: "312", domain: "ostravafoods.example", revenue: "$140M", owner: 1, addedDaysAgo: 402, color: "#B4532A", description: "Makes frozen pierogi, soups and ready meals for grocery chains in 14 states. Customer since last year." },
  { key: "pinecrest", name: "Pinecrest Property Group", sector: "construction", size: 50, city: "Charlotte", state: "NC", zip: "28202", address: "301 S Tryon Street", areaCode: "704", domain: "pinecrestproperty.example", revenue: "$18M", owner: 2, addedDaysAgo: 120, color: "#3C6E59", description: "Manages 40 mid-size office and retail properties across the Carolinas." },
  { key: "tallis", name: "Tallis Robotics", sector: "technology", size: 250, city: "Pittsburgh", state: "PA", zip: "15222", address: "2100 Smallman Street", areaCode: "412", domain: "tallisrobotics.example", revenue: "$37M", owner: 0, addedDaysAgo: 265, glyph: "hex", color: "#334155", description: "Builds autonomous carts for hospital and warehouse logistics. Fast-growing, engineering-led team." },
  { key: "meridianridge", name: "Meridian Ridge Schools", sector: "education", size: 500, city: "Columbus", state: "OH", zip: "43215", address: "77 S High Street", areaCode: "614", domain: "meridianridge.example", revenue: "$95M", owner: 3, addedDaysAgo: 58, color: "#6D5BA8", description: "Charter school network with 14 campuses and its own bus fleet." },
  { key: "saltbox", name: "Saltbox Coffee Roasters", sector: "food-beverage", size: 10, city: "Burlington", state: "VT", zip: "05401", address: "42 Pine Street", areaCode: "802", domain: "saltboxcoffee.example", revenue: "$2M", owner: 4, addedDaysAgo: 33, glyph: "drop", color: "#7C4A2D", description: "Specialty roaster supplying 90 cafés and grocers in New England." },
  { key: "fennimore", name: "Fennimore Legal", sector: "professional-services", size: 10, city: "Boston", state: "MA", zip: "02108", address: "15 Beacon Street, 6th floor", areaCode: "617", domain: "fennimorelegal.example", revenue: "$4M", owner: 2, addedDaysAgo: 150, color: "#1F3A5F", description: "Boutique employment-law firm with eight attorneys." },
  { key: "kitewing", name: "Kitewing Drone Services", sector: "technology", size: 10, city: "Fresno", state: "CA", zip: "93721", address: "1180 Fulton Street", areaCode: "559", domain: "kitewing.example", revenue: "$3M", owner: 3, addedDaysAgo: 12, glyph: "kite", color: "#0E7490", description: "Crop-mapping and spraying drones for farms in the Central Valley. Referred by Brightwater." },
  { key: "tamarack", name: "Tamarack Accounting Partners", sector: "financial-services", size: 50, city: "Minneapolis", state: "MN", zip: "55402", address: "90 S 7th Street", areaCode: "612", domain: "tamarackcpa.example", revenue: "$11M", owner: 1, addedDaysAgo: 175, color: "#4D6B3C", description: "Accounting and advisory firm for owner-led businesses." },
  { key: "arborvale", name: "Arbor & Vale Hotels", sector: "hospitality", size: 500, city: "Savannah", state: "GA", zip: "31401", address: "12 E Bay Street", areaCode: "912", domain: "arborandvale.example", revenue: "$120M", owner: 0, addedDaysAgo: 233, glyph: "arch", color: "#9A5B3B", description: "Nine boutique hotels across the Southeast. Housekeeping and front desk still run on paper schedules." },
  { key: "corbel", name: "Corbel Manufacturing", sector: "manufacturing", size: 250, city: "Grand Rapids", state: "MI", zip: "49503", address: "800 Monroe Avenue NW", areaCode: "616", domain: "corbelmfg.example", revenue: "$55M", owner: 1, addedDaysAgo: 87, glyph: "bars", color: "#475569", description: "Contract manufacturer of office furniture components; two plants, three shifts." },
  { key: "kelpie", name: "Kelpie Fleet Rentals", sector: "logistics", size: 50, city: "San Diego", state: "CA", zip: "92101", address: "650 Harbor Drive", areaCode: "619", domain: "kelpiefleet.example", revenue: "$16M", owner: 2, addedDaysAgo: 160, color: "#0369A1", description: "Rents vans and box trucks to small businesses across Southern California." },
  { key: "wrenfield", name: "Wrenfield Dental Group", sector: "healthcare", size: 50, city: "Raleigh", state: "NC", zip: "27601", address: "220 Fayetteville Street", areaCode: "919", domain: "wrenfielddental.example", revenue: "$8M", owner: 4, addedDaysAgo: 64, color: "#9D4F6B", description: "Four dental practices with a shared front office." },
  { key: "prairiewind", name: "Prairiewind Energy Co-op", sector: "energy", size: 250, city: "Tulsa", state: "OK", zip: "74103", address: "320 S Boston Avenue", areaCode: "918", domain: "prairiewind.example", revenue: "$70M", owner: 0, addedDaysAgo: 24, glyph: "sun", color: "#B7791F", description: "Member-owned electric co-op serving 40,000 rural homes, with 120 field technicians." },
  { key: "maplecourt", name: "Maplecourt Senior Living", sector: "healthcare", size: 250, city: "Madison", state: "WI", zip: "53703", address: "25 W Main Street", areaCode: "608", domain: "maplecourt.example", revenue: "$33M", owner: 3, addedDaysAgo: 110, color: "#A0522D", description: "Three senior-living communities with assisted living and memory care." },
  { key: "northgate", name: "Northgate Print Works", sector: "manufacturing", size: 10, city: "Providence", state: "RI", zip: "02903", address: "48 Weybosset Street", areaCode: "401", domain: "northgateprint.example", revenue: "$1.5M", owner: 4, addedDaysAgo: 40, color: "#57534E", description: "Commercial print shop for packaging, signage and event materials." },
  { key: "mesabright", name: "Mesa Bright Solar", sector: "energy", size: 50, city: "Tucson", state: "AZ", zip: "85701", address: "1 S Church Avenue", areaCode: "520", domain: "mesabright.example", revenue: "$12M", owner: 2, addedDaysAgo: 300, color: "#C2410C", description: "Residential and small-commercial solar installer with six install crews." },
  { key: "verdance", name: "Verdance Labs", sector: "technology", size: 50, city: "San Jose", state: "CA", zip: "95113", address: "150 Almaden Boulevard", areaCode: "408", domain: "verdancelabs.example", revenue: "$9M", owner: 1, addedDaysAgo: 45, glyph: "orbit", color: "#047857", description: "Plant-science lab running contract research for agriculture companies." },
  { key: "copperline", name: "Copperline Brewing", sector: "food-beverage", size: 50, city: "Asheville", state: "NC", zip: "28801", address: "9 Riverside Drive", areaCode: "828", domain: "copperlinebrewing.example", revenue: "$7M", owner: 4, addedDaysAgo: 128, color: "#B45309", description: "Craft brewery with a taproom and regional distribution in three states." },
  { key: "oakmere", name: "Oakmere Freight Brokers", sector: "logistics", size: 10, city: "Memphis", state: "TN", zip: "38103", address: "60 S Front Street", areaCode: "901", domain: "oakmerefreight.example", revenue: "$6M", owner: 3, addedDaysAgo: 9, color: "#365314", description: "Freight brokerage matching shippers with regional carriers." },
];

/* ── Contacts ────────────────────────────────────────────────────── */

const contacts: SampleContact[] = [
  // Brightwater Logistics
  { key: "amara", first: "Amara", last: "Okafor", title: "VP of Operations", company: "brightwater", gender: "female", status: "hot", tags: ["decision-maker", "champion"], owner: 0, portrait: 1, addedDaysAgo: 205, lastSeenDaysAgo: 0, newsletter: true, background: "Runs dispatch, fleet and the four depots. Joined Brightwater from a national carrier; wants one screen for routes and driver schedules." },
  { key: "ben", first: "Ben", last: "Castellano", title: "Fleet Manager", company: "brightwater", gender: "male", status: "warm", tags: ["technical-buyer"], owner: 0, addedDaysAgo: 160, lastSeenDaysAgo: 6, background: "Owns the scanner hardware and driver apps. Cares about offline mode and battery life." },
  { key: "ruth", first: "Ruth", last: "Engel", title: "Controller", company: "brightwater", gender: "female", status: "warm", tags: ["budget-holder"], owner: 0, addedDaysAgo: 120, lastSeenDaysAgo: 6, background: "Signs off anything over $20k. Prefers quarterly billing in year one." },
  // Cedar & Stone Architects
  { key: "julian", first: "Julian", last: "Park", title: "Managing Principal", company: "cedarstone", gender: "male", status: "warm", tags: ["decision-maker"], owner: 1, addedDaysAgo: 90, lastSeenDaysAgo: 9, background: "Founded the studio. Wants to see who is working on which project without another weekly meeting." },
  { key: "tessa", first: "Tessa", last: "Moreau", title: "Studio Operations Manager", company: "cedarstone", gender: "female", status: "cold", tags: [], owner: 1, addedDaysAgo: 88, lastSeenDaysAgo: 30, background: "Keeps the resourcing spreadsheet today. Skeptical of another tool." },
  // Halvorsen Marine Supply
  { key: "erik", first: "Erik", last: "Halvorsen", title: "Owner", company: "halvorsen", gender: "male", status: "warm", tags: ["decision-maker"], owner: 2, addedDaysAgo: 70, lastSeenDaysAgo: 8, background: "Second-generation owner. Lost a deal with us last spring over price; open to an inventory-only trial." },
  { key: "mina", first: "Mina", last: "Sato", title: "Warehouse Lead", company: "halvorsen", gender: "female", status: "cold", tags: [], owner: 2, addedDaysAgo: 68, lastSeenDaysAgo: 40, background: "Runs the pick floor. Would be the day-to-day user." },
  // Larkspur Health Clinics
  { key: "layla", first: "Layla", last: "Haddad", title: "Chief Operating Officer", company: "larkspur", gender: "female", status: "hot", tags: ["decision-maker", "budget-holder"], owner: 0, portrait: 5, addedDaysAgo: 180, lastSeenDaysAgo: 1, newsletter: true, background: "Leading the rollout to all six clinics. Data-driven; asked for a phased plan with clear milestones." },
  { key: "samuel", first: "Samuel", last: "Ortiz", title: "Medical Director", company: "larkspur", gender: "male", status: "warm", tags: [], owner: 0, addedDaysAgo: 150, lastSeenDaysAgo: 12, background: "Sponsored the pilot at the downtown clinic. Cares about provider schedules and patient wait times." },
  { key: "kayla", first: "Kayla", last: "Brooks", title: "Practice Manager", company: "larkspur", gender: "female", status: "warm", tags: ["champion"], owner: 0, addedDaysAgo: 140, lastSeenDaysAgo: 4, background: "Day-to-day admin from the pilot. Our strongest internal advocate." },
  // Quarry Lane Builders
  { key: "wes", first: "Wes", last: "Calloway", title: "Project Executive", company: "quarrylane", gender: "male", status: "cold", tags: [], owner: 3, addedDaysAgo: 140, lastSeenDaysAgo: 20, background: "Chose a construction-specific tool over us. Keep in touch for the service division." },
  { key: "nora", first: "Nora", last: "Lindgren", title: "Office Manager", company: "quarrylane", gender: "female", status: "warm", tags: [], owner: 3, addedDaysAgo: 130, lastSeenDaysAgo: 26, background: "Friendly contact; shares updates on new projects." },
  // Ostrava Foods
  { key: "rohan", first: "Rohan", last: "Mehta", title: "Head of Procurement", company: "ostrava", gender: "male", status: "in-contract", tags: ["budget-holder"], owner: 1, portrait: 6, addedDaysAgo: 398, lastSeenDaysAgo: 2, newsletter: true, background: "Signed the original license and this year's renewal. Wants analytics for plant managers next." },
  { key: "magda", first: "Magda", last: "Novak", title: "Plant Controller", company: "ostrava", gender: "female", status: "in-contract", tags: [], owner: 1, addedDaysAgo: 380, lastSeenDaysAgo: 15, background: "Owns invoicing and cost reporting for both plants." },
  { key: "luis", first: "Luis", last: "Herrera", title: "IT Manager", company: "ostrava", gender: "male", status: "warm", tags: ["technical-buyer"], owner: 1, addedDaysAgo: 300, lastSeenDaysAgo: 2, background: "Handles SSO and integrations. Asked for the analytics data export spec." },
  // Pinecrest Property Group
  { key: "caroline", first: "Caroline", last: "Ashby", title: "Director of Property Operations", company: "pinecrest", gender: "female", status: "warm", tags: ["decision-maker"], owner: 2, addedDaysAgo: 118, lastSeenDaysAgo: 10, background: "Wants maintenance tickets from tenants in one queue with photos." },
  { key: "devon", first: "Devon", last: "Price", title: "Maintenance Supervisor", company: "pinecrest", gender: "male", status: "cold", tags: [], owner: 2, addedDaysAgo: 100, lastSeenDaysAgo: 45, background: "Leads a team of 12 technicians." },
  // Tallis Robotics
  { key: "kenji", first: "Kenji", last: "Mori", title: "Director of IT", company: "tallis", gender: "male", status: "hot", tags: ["technical-buyer", "champion"], owner: 0, portrait: 2, addedDaysAgo: 260, lastSeenDaysAgo: 0, background: "Evaluating our API for their parts inventory. Very responsive; prefers short async updates over meetings." },
  { key: "ingrid", first: "Ingrid", last: "Solberg", title: "CFO", company: "tallis", gender: "female", status: "warm", tags: ["budget-holder"], owner: 0, addedDaysAgo: 230, lastSeenDaysAgo: 5, background: "Approves multi-year terms; prefers annual payments with a discount." },
  { key: "arjun", first: "Arjun", last: "Desai", title: "Supply Chain Lead", company: "tallis", gender: "male", status: "warm", tags: [], owner: 0, addedDaysAgo: 200, lastSeenDaysAgo: 11, background: "Will own inventory workflows once live." },
  // Meridian Ridge Schools
  { key: "marcus", first: "Marcus", last: "Bell", title: "Director of Facilities & Transport", company: "meridianridge", gender: "male", status: "warm", tags: ["decision-maker"], owner: 3, portrait: 8, addedDaysAgo: 56, lastSeenDaysAgo: 3, background: "Runs buses and facilities for 14 campuses. Wants route changes to reach drivers instantly." },
  { key: "joanne", first: "Joanne", last: "Fitch", title: "Business Manager", company: "meridianridge", gender: "female", status: "cold", tags: ["budget-holder"], owner: 3, addedDaysAgo: 50, lastSeenDaysAgo: 18, background: "Budget cycle closes in spring; needs pricing per campus." },
  // Saltbox Coffee Roasters
  { key: "tom", first: "Tom", last: "Aldridge", title: "Founder", company: "saltbox", gender: "male", status: "warm", tags: ["decision-maker"], owner: 4, addedDaysAgo: 32, lastSeenDaysAgo: 7, background: "Roaster turned founder. Wants wholesale orders out of email." },
  { key: "ivy", first: "Ivy", last: "Chen", title: "Wholesale Manager", company: "saltbox", gender: "female", status: "hot", tags: ["champion", "event-lead"], owner: 4, addedDaysAgo: 30, lastSeenDaysAgo: 2, background: "Met at the regional food-service expo. Handles 90 wholesale accounts by hand." },
  // Fennimore Legal
  { key: "margaret", first: "Margaret", last: "Fennimore", title: "Managing Partner", company: "fennimore", gender: "female", status: "cold", tags: ["decision-maker"], owner: 2, addedDaysAgo: 148, lastSeenDaysAgo: 12, background: "Paused the project after a partner left. Revisit next fiscal year." },
  { key: "paul", first: "Paul", last: "Okoye", title: "Office Administrator", company: "fennimore", gender: "male", status: "warm", tags: [], owner: 2, addedDaysAgo: 140, lastSeenDaysAgo: 60, background: "Helpful contact for scheduling." },
  // Kitewing Drone Services
  { key: "sam", first: "Sam", last: "Delgado", title: "Co-founder", company: "kitewing", gender: "male", status: "hot", tags: ["decision-maker", "referral"], owner: 3, addedDaysAgo: 11, lastSeenDaysAgo: 1, background: "Referred by Amara at Brightwater. Needs maintenance logs per drone for their insurer." },
  { key: "bea", first: "Bea", last: "Navarro", title: "Operations Lead", company: "kitewing", gender: "female", status: "warm", tags: [], owner: 3, addedDaysAgo: 10, lastSeenDaysAgo: 4, background: "Schedules pilots and flights; will run the trial." },
  // Tamarack Accounting Partners
  { key: "henrik", first: "Henrik", last: "Dahl", title: "Partner", company: "tamarack", gender: "male", status: "warm", tags: ["decision-maker"], owner: 1, addedDaysAgo: 170, lastSeenDaysAgo: 6, background: "Customer on the starter plan; exploring a client portal for 300 business clients." },
  { key: "alicia", first: "Alicia", last: "Moen", title: "IT Coordinator", company: "tamarack", gender: "female", status: "cold", tags: ["technical-buyer"], owner: 1, addedDaysAgo: 160, lastSeenDaysAgo: 35, background: "Needs a SOC 2 report before any new vendor." },
  // Arbor & Vale Hotels
  { key: "elena", first: "Elena", last: "Vargas", title: "Director of Operations", company: "arborvale", gender: "female", status: "hot", tags: ["decision-maker", "champion"], owner: 0, portrait: 3, addedDaysAgo: 228, lastSeenDaysAgo: 0, newsletter: true, background: "Owns operations for all nine properties. Expanded seats last month; now scoping the full rollout." },
  { key: "grant", first: "Grant", last: "Whitaker", title: "Regional General Manager", company: "arborvale", gender: "male", status: "warm", tags: [], owner: 0, addedDaysAgo: 200, lastSeenDaysAgo: 7, background: "Runs the three Georgia hotels; first wave of the expansion." },
  { key: "lena", first: "Lena", last: "Fischer", title: "Procurement Specialist", company: "arborvale", gender: "female", status: "warm", tags: ["budget-holder"], owner: 0, addedDaysAgo: 60, lastSeenDaysAgo: 2, background: "Runs vendor reviews. Needs the security questionnaire and insurance certificate." },
  // Corbel Manufacturing
  { key: "martin", first: "Martin", last: "Kessler", title: "Plant Manager", company: "corbel", gender: "male", status: "warm", tags: ["champion"], owner: 1, portrait: 4, addedDaysAgo: 84, lastSeenDaysAgo: 5, background: "Thirty years on the floor. Wants scanning tested on the night shift before anything else." },
  { key: "diane", first: "Diane", last: "Kowalski", title: "VP of Finance", company: "corbel", gender: "female", status: "cold", tags: ["budget-holder"], owner: 1, addedDaysAgo: 80, lastSeenDaysAgo: 28, background: "Wants ROI numbers from the pilot before a wider rollout." },
  // Kelpie Fleet Rentals
  { key: "rafael", first: "Rafael", last: "Soto", title: "Fleet Director", company: "kelpie", gender: "male", status: "warm", tags: ["decision-maker"], owner: 2, addedDaysAgo: 158, lastSeenDaysAgo: 4, background: "Bought route planning last month; now wants a check-in app for returns." },
  { key: "chloe", first: "Chloe", last: "Bennett", title: "Customer Operations Manager", company: "kelpie", gender: "female", status: "cold", tags: [], owner: 2, addedDaysAgo: 150, lastSeenDaysAgo: 22, background: "Handles damage claims at return." },
  // Wrenfield Dental Group
  { key: "anita", first: "Anita", last: "Rao", title: "Practice Owner", company: "wrenfield", gender: "female", status: "hot", tags: ["decision-maker"], owner: 4, addedDaysAgo: 62, lastSeenDaysAgo: 3, background: "Approved the budget for patient-recall automation." },
  { key: "cole", first: "Cole", last: "Jennings", title: "Office Manager", company: "wrenfield", gender: "male", status: "warm", tags: ["champion"], owner: 4, addedDaysAgo: 60, lastSeenDaysAgo: 3, background: "Runs the shared front office; keen to cut no-shows." },
  // Prairiewind Energy Co-op
  { key: "hannah", first: "Hannah", last: "Lindqvist", title: "CFO", company: "prairiewind", gender: "female", status: "warm", tags: ["budget-holder"], owner: 0, portrait: 7, addedDaysAgo: 22, lastSeenDaysAgo: 1, background: "New to the co-op this year. Wants crew time tracking tied to work orders for the board report." },
  { key: "travis", first: "Travis", last: "Boone", title: "Field Operations Manager", company: "prairiewind", gender: "male", status: "cold", tags: [], owner: 0, addedDaysAgo: 20, lastSeenDaysAgo: 20, background: "Runs 120 field technicians across 9 districts." },
  // Maplecourt Senior Living
  { key: "ellen", first: "Ellen", last: "Thorpe", title: "Executive Director", company: "maplecourt", gender: "female", status: "warm", tags: ["decision-maker"], owner: 3, addedDaysAgo: 105, lastSeenDaysAgo: 1, background: "Needs board approval for anything above $40k." },
  { key: "victor", first: "Victor", last: "Ng", title: "Facilities Manager", company: "maplecourt", gender: "male", status: "cold", tags: [], owner: 3, addedDaysAgo: 100, lastSeenDaysAgo: 42, background: "Would own maintenance requests across three buildings." },
  // Northgate Print Works
  { key: "frank", first: "Frank", last: "DeLuca", title: "Owner", company: "northgate", gender: "male", status: "cold", tags: ["decision-maker"], owner: 4, addedDaysAgo: 39, lastSeenDaysAgo: 3, background: "Small shop, tight budget. Interested in automating the print queue." },
  // Mesa Bright Solar
  { key: "carmen", first: "Carmen", last: "Ruiz", title: "Operations Director", company: "mesabright", gender: "female", status: "hot", tags: ["champion"], owner: 2, addedDaysAgo: 290, lastSeenDaysAgo: 2, background: "Happy customer of the field app; wants crew dispatch next." },
  { key: "jake", first: "Jake", last: "Turner", title: "Install Crew Lead", company: "mesabright", gender: "male", status: "warm", tags: [], owner: 2, addedDaysAgo: 250, lastSeenDaysAgo: 14, background: "Power user of the field app." },
  // Verdance Labs
  { key: "yuki", first: "Yuki", last: "Tanaka", title: "Lab Operations Manager", company: "verdance", gender: "female", status: "warm", tags: ["technical-buyer"], owner: 1, addedDaysAgo: 44, lastSeenDaysAgo: 12, background: "Booking shared lab equipment in a calendar today; double-bookings weekly." },
  { key: "oliver", first: "Oliver", last: "Grant", title: "Head of Finance", company: "verdance", gender: "male", status: "cold", tags: ["budget-holder"], owner: 1, addedDaysAgo: 40, lastSeenDaysAgo: 40, background: "Not yet engaged." },
  // Copperline Brewing
  { key: "molly", first: "Molly", last: "Harper", title: "Co-owner", company: "copperline", gender: "female", status: "warm", tags: ["decision-maker"], owner: 4, addedDaysAgo: 125, lastSeenDaysAgo: 5, background: "Bought taproom inventory last month; reviewing the production-planning proposal." },
  { key: "andre", first: "Andre", last: "Simmons", title: "Distribution Manager", company: "copperline", gender: "male", status: "warm", tags: [], owner: 4, addedDaysAgo: 110, lastSeenDaysAgo: 19, background: "Plans deliveries to 200 accounts in three states." },
  // Oakmere Freight Brokers
  { key: "darnell", first: "Darnell", last: "Hayes", title: "Founder", company: "oakmere", gender: "male", status: "warm", tags: ["decision-maker", "referral"], owner: 3, addedDaysAgo: 8, lastSeenDaysAgo: 2, background: "Ex-Brightwater dispatcher who started his own brokerage. Referred by Amara." },
  { key: "lucy", first: "Lucy", last: "Pham", title: "Dispatch Supervisor", company: "oakmere", gender: "female", status: "cold", tags: [], owner: 3, addedDaysAgo: 7, lastSeenDaysAgo: 7, background: "Runs the dispatch desk with two coordinators." },
];

/* ── Deals ───────────────────────────────────────────────────────── */

const deals: SampleDeal[] = [
  // Lead
  { key: "prairie-crews", name: "Field crew scheduling", company: "prairiewind", contacts: ["hannah", "travis"], stage: "lead", amount: 45000, category: "new-business", owner: 0, createdDaysAgo: 6, closeInDays: 48, description: "Crews book jobs over text and whiteboards. Scheduling plus mobile time tracking for 120 field technicians." },
  { key: "northgate-queue", name: "Print queue automation", company: "northgate", contacts: ["frank"], stage: "lead", amount: 8500, category: "new-business", owner: 4, createdDaysAgo: 3, closeInDays: 40, description: "Replace the whiteboard job queue with digital work orders and customer status updates." },
  { key: "oakmere-board", name: "Brokerage dispatch board", company: "oakmere", contacts: ["darnell", "lucy"], stage: "lead", amount: 14000, category: "new-business", owner: 3, createdDaysAgo: 2, closeInDays: 55, description: "Dispatch board for two coordinators and around 60 regional carriers." },
  { key: "halvorsen-trial", name: "Inventory module trial", company: "halvorsen", contacts: ["erik", "mina"], stage: "lead", amount: 12500, category: "new-business", owner: 2, createdDaysAgo: 9, closeInDays: 35, description: "Inventory-only starting point after last spring's lost deal. 30-day trial on one warehouse." },
  { key: "kitewing-logs", name: "Drone maintenance logs", company: "kitewing", contacts: ["sam", "bea"], stage: "lead", amount: 9800, category: "new-business", owner: 3, createdDaysAgo: 1, closeInDays: 60, description: "Per-drone maintenance records and flight logs that their insurer can audit." },
  { key: "verdance-lab", name: "Lab equipment scheduling", company: "verdance", contacts: ["yuki"], stage: "lead", amount: 26000, category: "new-business", owner: 1, createdDaysAgo: 12, closeInDays: 45, description: "Bookable equipment calendar with usage reports per client project." },
  // Qualified
  { key: "meridian-transport", name: "Transport scheduling — 14 campuses", company: "meridianridge", contacts: ["marcus", "joanne"], stage: "qualified", amount: 55000, category: "new-business", owner: 3, createdDaysAgo: 21, closeInDays: 30, description: "Bus routes and driver schedules for 14 campuses, with instant change alerts to drivers." },
  { key: "corbel-pilot", name: "Warehouse scanning pilot", company: "corbel", contacts: ["martin", "diane"], stage: "qualified", amount: 38000, category: "new-business", owner: 1, createdDaysAgo: 18, closeInDays: 26, description: "30-day pilot on two lines, night shift first. Success = fewer mis-picks and faster cycle counts." },
  { key: "cedar-resourcing", name: "Studio resource planning", company: "cedarstone", contacts: ["julian", "tessa"], stage: "qualified", amount: 16000, category: "new-business", owner: 1, createdDaysAgo: 15, closeInDays: 33, description: "Project staffing view for 45 architects; replaces the resourcing spreadsheet." },
  { key: "mesa-dispatch", name: "Install crew dispatch", company: "mesabright", contacts: ["carmen", "jake"], stage: "qualified", amount: 22500, category: "expansion", owner: 2, createdDaysAgo: 11, closeInDays: 21, description: "Add dispatch to the field app they already use, for six install crews." },
  { key: "saltbox-portal", name: "Wholesale order portal", company: "saltbox", contacts: ["ivy", "tom"], stage: "qualified", amount: 7200, category: "new-business", owner: 4, createdDaysAgo: 8, closeInDays: 19, description: "Self-serve ordering for 90 wholesale accounts; ends order-by-email." },
  { key: "pinecrest-tickets", name: "Property maintenance tickets", company: "pinecrest", contacts: ["caroline", "devon"], stage: "qualified", amount: 19500, category: "new-business", owner: 2, createdDaysAgo: 25, closeInDays: 28, description: "Tenant requests with photos, routed to 12 technicians across 40 properties." },
  // Proposal
  { key: "larkspur-rollout", name: "Multi-site rollout — 6 clinics", company: "larkspur", contacts: ["layla", "kayla"], stage: "proposal", amount: 84000, category: "new-business", owner: 0, createdDaysAgo: 34, closeInDays: 16, description: "Phased rollout to all six clinics after the downtown pilot: two Austin sites first, then one per month." },
  { key: "tallis-api", name: "Inventory + API integration", company: "tallis", contacts: ["kenji", "arjun", "ingrid"], stage: "proposal", amount: 72000, category: "new-business", owner: 0, createdDaysAgo: 29, closeInDays: 12, description: "Parts inventory with webhooks into their fleet software. Three-year term on the table." },
  { key: "kelpie-checkin", name: "Fleet rental check-in app", company: "kelpie", contacts: ["rafael", "chloe"], stage: "proposal", amount: 31000, category: "expansion", owner: 2, createdDaysAgo: 27, closeInDays: 18, description: "Photo check-in and damage notes at return, linked to the route planning they bought." },
  { key: "copperline-production", name: "Brewery production planning", company: "copperline", contacts: ["molly", "andre"], stage: "proposal", amount: 18400, category: "expansion", owner: 4, createdDaysAgo: 19, closeInDays: 14, description: "Brew schedule, tank planning and distribution runs in one calendar." },
  { key: "tamarack-portal", name: "Client portal & scheduling", company: "tamarack", contacts: ["henrik", "alicia"], stage: "proposal", amount: 24000, category: "expansion", owner: 1, createdDaysAgo: 23, closeInDays: 20, description: "Branded portal for 300 business clients: document requests and appointment booking." },
  // Negotiation
  { key: "brightwater-dispatch", name: "Dispatch platform — 60 seats", company: "brightwater", contacts: ["amara", "ben", "ruth"], stage: "negotiation", amount: 96000, category: "new-business", owner: 0, createdDaysAgo: 41, closeInDays: 6, description: "Company-wide dispatch for four depots. Open items: 99.9% uptime SLA and quarterly billing for year one." },
  { key: "arborvale-rollout", name: "Multi-property rollout", company: "arborvale", contacts: ["elena", "lena", "grant"], stage: "negotiation", amount: 128000, category: "expansion", owner: 0, createdDaysAgo: 52, closeInDays: 10, description: "Housekeeping and front-desk scheduling for all nine hotels. Security review with procurement in progress." },
  { key: "ostrava-analytics", name: "Analytics add-on", company: "ostrava", contacts: ["rohan", "luis"], stage: "negotiation", amount: 28000, category: "expansion", owner: 1, createdDaysAgo: 16, closeInDays: 8, description: "Plant dashboards for 12 managers; two-week trial running now." },
  { key: "wrenfield-recall", name: "Patient recall automation", company: "wrenfield", contacts: ["anita", "cole"], stage: "negotiation", amount: 21600, category: "new-business", owner: 4, createdDaysAgo: 31, closeInDays: 4, description: "Automated recall texts and online booking for four practices. Budget approved." },
  { key: "maplecourt-services", name: "Resident services scheduling", company: "maplecourt", contacts: ["ellen", "victor"], stage: "negotiation", amount: 47500, category: "new-business", owner: 3, createdDaysAgo: 38, closeInDays: -2, description: "Care-team and maintenance scheduling for three communities. Waiting on the board meeting." },
  // Won — this month
  { key: "ostrava-renewal", name: "Annual renewal FY27", company: "ostrava", contacts: ["rohan", "magda"], stage: "won", amount: 64000, category: "renewal", owner: 1, createdDaysAgo: 46, closed: { monthsAgo: 0, at: 0.7 }, description: "Three-year renewal of the operations platform for both plants." },
  { key: "brightwater-onboarding", name: "Onboarding & training package", company: "brightwater", contacts: ["ruth", "amara"], stage: "won", amount: 12000, category: "services", owner: 0, createdDaysAgo: 30, closed: { monthsAgo: 0, at: 0.45 }, description: "Train-the-trainer sessions for dispatch leads at all four depots." },
  { key: "tallis-support", name: "Premium support upgrade", company: "tallis", contacts: ["ingrid"], stage: "won", amount: 9600, category: "expansion", owner: 0, createdDaysAgo: 20, closed: { monthsAgo: 0, at: 0.9 }, description: "24/7 support with a named engineer." },
  { key: "arborvale-seats", name: "Expansion — 25 more seats", company: "arborvale", contacts: ["grant", "elena"], stage: "won", amount: 36000, category: "expansion", owner: 0, createdDaysAgo: 40, closed: { monthsAgo: 0, at: 0.2 }, description: "Seats for the three Georgia hotels ahead of the full rollout." },
  // Won — last month
  { key: "kelpie-routes", name: "Route planning module", company: "kelpie", contacts: ["rafael"], stage: "won", amount: 27500, category: "new-business", owner: 2, createdDaysAgo: 70, closed: { monthsAgo: 1, at: 0.6 }, description: "Daily delivery routing for the rental fleet." },
  { key: "larkspur-pilot", name: "Clinic scheduling pilot", company: "larkspur", contacts: ["samuel", "kayla"], stage: "won", amount: 15000, category: "new-business", owner: 0, createdDaysAgo: 80, closed: { monthsAgo: 1, at: 0.3 }, description: "Pilot at the downtown clinic: provider schedules and patient reminders." },
  { key: "copperline-taproom", name: "Taproom inventory", company: "copperline", contacts: ["molly"], stage: "won", amount: 6800, category: "new-business", owner: 4, createdDaysAgo: 60, closed: { monthsAgo: 1, at: 0.8 }, description: "Keg and taproom stock tracking." },
  // Won — earlier (archived off the board, still counted in reports)
  { key: "brightwater-pilot", name: "Dispatch pilot — Portland depot", company: "brightwater", contacts: ["amara", "ben"], stage: "won", amount: 18000, category: "new-business", owner: 0, createdDaysAgo: 120, closed: { monthsAgo: 2, at: 0.5 }, archived: true, description: "Pilot at the Portland depot that led to the company-wide deal." },
  { key: "meridian-workorders", name: "Facilities work orders", company: "meridianridge", contacts: ["marcus"], stage: "won", amount: 21000, category: "new-business", owner: 3, createdDaysAgo: 95, closed: { monthsAgo: 2, at: 0.8 }, archived: true, description: "Facilities requests for 14 campuses." },
  { key: "ostrava-license", name: "Plant scheduling license", company: "ostrava", contacts: ["rohan"], stage: "won", amount: 58000, category: "new-business", owner: 1, createdDaysAgo: 160, closed: { monthsAgo: 3, at: 0.4 }, archived: true, description: "Shift scheduling for two plants." },
  { key: "tallis-implementation", name: "Implementation services", company: "tallis", contacts: ["kenji"], stage: "won", amount: 12000, category: "services", owner: 0, createdDaysAgo: 130, closed: { monthsAgo: 3, at: 0.7 }, archived: true, description: "Data migration and SSO setup." },
  { key: "mesa-fieldapp", name: "Field app rollout", company: "mesabright", contacts: ["carmen"], stage: "won", amount: 14500, category: "new-business", owner: 2, createdDaysAgo: 170, closed: { monthsAgo: 4, at: 0.6 }, archived: true, description: "Mobile job sheets for six install crews." },
  { key: "kelpie-telematics", name: "Fleet telematics integration", company: "kelpie", contacts: ["rafael"], stage: "won", amount: 16800, category: "services", owner: 2, createdDaysAgo: 180, closed: { monthsAgo: 4, at: 0.3 }, archived: true, description: "Connected vehicle GPS to dispatch." },
  { key: "tamarack-starter", name: "Scheduling starter plan", company: "tamarack", contacts: ["henrik"], stage: "won", amount: 7500, category: "new-business", owner: 1, createdDaysAgo: 175, closed: { monthsAgo: 5, at: 0.5 }, archived: true, description: "Appointment scheduling for five partners." },
  { key: "maplecourt-kiosk", name: "Visitor check-in kiosks", company: "maplecourt", contacts: ["ellen"], stage: "won", amount: 24000, category: "new-business", owner: 3, createdDaysAgo: 190, closed: { monthsAgo: 5, at: 0.75 }, archived: true, description: "Check-in kiosks at three community entrances." },
  // Lost
  { key: "fennimore-rollout", name: "Firm-wide matter scheduling", company: "fennimore", contacts: ["margaret", "paul"], stage: "lost", amount: 32000, category: "new-business", owner: 2, createdDaysAgo: 75, closed: { monthsAgo: 0, at: 0.3 }, description: "Paused after a partner left the firm. Revisit next fiscal year." },
  { key: "quarry-sites", name: "Job site scheduling", company: "quarrylane", contacts: ["wes"], stage: "lost", amount: 19000, category: "new-business", owner: 3, createdDaysAgo: 90, closed: { monthsAgo: 1, at: 0.7 }, description: "Went with a construction-specific tool. Service division may still be a fit." },
  { key: "halvorsen-dock", name: "Dockside inventory", company: "halvorsen", contacts: ["erik"], stage: "lost", amount: 11000, category: "new-business", owner: 2, createdDaysAgo: 140, closed: { monthsAgo: 2, at: 0.4 }, archived: true, description: "Lost on price; reopened as an inventory-only trial." },
  { key: "pinecrest-tenant", name: "Tenant mobile app", company: "pinecrest", contacts: ["caroline"], stage: "lost", amount: 15000, category: "new-business", owner: 2, createdDaysAgo: 150, closed: { monthsAgo: 3, at: 0.2 }, archived: true, description: "Tenant app scope was too early; the maintenance tickets deal replaced it." },
  { key: "northgate-scheduling", name: "Press scheduling", company: "northgate", contacts: ["frank"], stage: "lost", amount: 6000, category: "new-business", owner: 4, createdDaysAgo: 70, closed: { monthsAgo: 1, at: 0.2 }, archived: true, description: "Too early for a two-press shop." },
];

/* ── Contact notes (newest first per contact) ────────────────────── */

const contactNotes: Record<string, SampleNote[]> = {
  amara: [
    { daysAgo: 0, owner: 0, status: "hot", text: "Call with Amara: legal is fine with the order form except the SLA. If we confirm 99.9% uptime on the annual plan she can sign **this week**." },
    { daysAgo: 6, owner: 0, status: "hot", text: "Pricing call with Amara and Ruth. Agreed on quarterly billing for year one. Amara will present to the CEO on Thursday." },
    { daysAgo: 15, owner: 0, status: "warm", text: "Demo for eight dispatchers went really well. Favourite feature: drag-and-drop to reassign a route. Concern: offline mode on their older Android scanners." },
    { daysAgo: 48, owner: 0, status: "warm", text: "Portland depot pilot wrapped up. On-time departures up 11%, and drivers stopped calling dispatch for route changes." },
  ],
  ben: [
    { daysAgo: 6, owner: 0, status: "warm", text: "Ben tested offline mode on their rugged Android scanners. Works, but sync takes ~40 seconds on reconnect. Logged with product." },
  ],
  ruth: [
    { daysAgo: 6, owner: 0, status: "warm", text: "Ruth confirmed budget sits in Q4 opex. Needs quarterly invoices and a W-9 before PO." },
  ],
  layla: [
    { daysAgo: 1, owner: 0, status: "hot", text: "Layla wants the two Austin clinics live in week one, then one site per month. Updating the proposal timeline and adding a success review after month two." },
    { daysAgo: 9, owner: 0, status: "hot", text: "Reviewed pilot results with Layla: average wait time down 9 minutes, no-shows down 18%. She is taking the rollout to the board." },
    { daysAgo: 30, owner: 0, status: "warm", text: "Intro call. Layla joined Larkspur this spring as COO and inherited our pilot. Very metrics-focused." },
  ],
  kayla: [
    { daysAgo: 4, owner: 0, status: "warm", text: "Kayla shared the clinic staffing templates. She will be admin for the rollout." },
  ],
  samuel: [
    { daysAgo: 12, owner: 0, status: "warm", text: "Dr. Ortiz is happy with provider schedules. Asked whether on-call rotations can live in the same calendar (yes)." },
  ],
  kenji: [
    { daysAgo: 0, owner: 0, status: "hot", text: "Kenji's team finished testing the API sandbox. They need webhooks for stock changes. Sent the beta docs, and he wants a call with our engineer tomorrow." },
    { daysAgo: 12, owner: 0, status: "hot", text: "Proposal sent: three-year term at 8% off. Kenji will walk Ingrid through the numbers." },
    { daysAgo: 26, owner: 0, status: "warm", text: "Technical deep-dive with Kenji and Arjun. SSO, audit log and data export all check out." },
  ],
  ingrid: [
    { daysAgo: 5, owner: 0, status: "warm", text: "Ingrid prefers annual payments if we hold the discount. Sending a three-year option with annual billing." },
  ],
  elena: [
    { daysAgo: 0, owner: 0, status: "hot", text: "Elena confirmed all nine properties are in scope. Procurement needs our security questionnaire by Friday, then she can push for signature." },
    { daysAgo: 9, owner: 0, status: "hot", text: "Site visit at the Savannah flagship. Housekeeping and the front desk both run on paper schedules. Elena wants the rollout before the spring season." },
    { daysAgo: 35, owner: 0, status: "warm", text: "Elena approved 25 more seats for the Georgia hotels. Grant will run the first wave." },
  ],
  lena: [
    { daysAgo: 2, owner: 0, status: "warm", text: "Lena sent the vendor security questionnaire (68 questions) and asked for our insurance certificate." },
  ],
  grant: [
    { daysAgo: 7, owner: 0, status: "warm", text: "Grant says front-desk staff adopted the tool in a week. Asked for a shift-swap feature." },
  ],
  rohan: [
    { daysAgo: 2, owner: 1, status: "in-contract", text: "Rohan asked for a two-week trial of the analytics dashboards for the plant managers. Trial switched on." },
    { daysAgo: 8, owner: 1, status: "in-contract", text: "Renewal signed for three years. Rohan wants a QBR in January with both plant managers." },
  ],
  luis: [
    { daysAgo: 2, owner: 1, status: "warm", text: "Luis needs the analytics export spec before the trial ends. Sent the CSV and API docs." },
  ],
  magda: [
    { daysAgo: 15, owner: 1, status: "in-contract", text: "Magda confirmed the PO for the renewal. Invoices go to the plant controller inbox." },
  ],
  marcus: [
    { daysAgo: 3, owner: 3, status: "warm", text: "Marcus is collecting bus routes from all 14 campuses. Next step: a scoping workshop with the transport coordinators." },
    { daysAgo: 20, owner: 3, status: "warm", text: "Marcus loved how quickly route changes reached drivers in the demo. Budget needs Joanne." },
  ],
  hannah: [
    { daysAgo: 1, owner: 0, status: "warm", text: "Hannah needs crew hours tied to work orders for the board report. Asked for headcount by district before we price it." },
    { daysAgo: 5, owner: 0, status: "warm", text: "Intro call. Hannah joined the co-op in January from a utility in Kansas. Clear pain: overtime she can't explain to the board." },
  ],
  martin: [
    { daysAgo: 5, owner: 1, status: "warm", text: "Martin wants scanners tested on the night shift first. Pilot scope: two lines, 30 days, success measured on mis-picks." },
    { daysAgo: 18, owner: 1, status: "warm", text: "Plant tour in Grand Rapids. Paper pick lists everywhere. Martin has been asking for scanning for two years." },
  ],
  sam: [
    { daysAgo: 1, owner: 3, status: "hot", text: "Sam needs maintenance logs per drone for their insurance renewal next month. Fast-moving. Sending pricing today." },
  ],
  ivy: [
    { daysAgo: 2, owner: 4, status: "hot", text: "Ivy loved the wholesale portal mockups. Wants to launch before the holiday orders start." },
  ],
  anita: [
    { daysAgo: 3, owner: 4, status: "hot", text: "Anita approved the budget. Waiting on the signed order form from their accountant." },
  ],
  carmen: [
    { daysAgo: 2, owner: 2, status: "hot", text: "Carmen wants dispatch for all six crews before the spring install season. Demo with crew leads booked." },
  ],
  ellen: [
    { daysAgo: 1, owner: 3, status: "warm", text: "Board meeting moved to next week, so signature slips. Ellen is still positive. Follow up Monday." },
  ],
  darnell: [
    { daysAgo: 2, owner: 3, status: "warm", text: "Darnell knows our dispatch tool from his Brightwater days. Small team, wants month-to-month to start." },
  ],
  molly: [
    { daysAgo: 5, owner: 4, status: "warm", text: "Molly is reviewing the production-planning proposal with her co-owner. Question on tank capacity planning." },
  ],
  henrik: [
    { daysAgo: 6, owner: 1, status: "warm", text: "Henrik wants the client portal branded with their colours. Alicia must review security first." },
  ],
  rafael: [
    { daysAgo: 4, owner: 2, status: "warm", text: "Rafael shared their damage-claim process. Check-in photos would save his team about six hours a week." },
  ],
  margaret: [
    { daysAgo: 12, owner: 2, status: "cold", text: "Margaret paused the project after a partner left. Revisit in the new fiscal year." },
  ],
  frank: [
    { daysAgo: 3, owner: 4, status: "cold", text: "Frank asked for something simple and cheap. Sent the starter plan." },
  ],
  erik: [
    { daysAgo: 8, owner: 2, status: "warm", text: "Erik is open to an inventory-only trial at one warehouse. Price was the blocker last time." },
  ],
  julian: [
    { daysAgo: 9, owner: 1, status: "warm", text: "Discovery with Julian. Forty-five architects, resourcing done in a spreadsheet only Tessa understands." },
  ],
  caroline: [
    { daysAgo: 10, owner: 2, status: "warm", text: "Caroline wants tenant requests with photos in one queue. Asked for a property-management case study." },
  ],
  yuki: [
    { daysAgo: 12, owner: 1, status: "warm", text: "Yuki describes weekly double-bookings on the sequencer. Wants usage reports per client project." },
  ],
};

/**
 * Notes for contacts without a hand-written note above. {first} and
 * {company} are filled in; one is picked per contact based on status.
 */
const noteTemplates: Record<SampleContact["status"], string[]> = {
  cold: [
    "Intro email to {first}. No reply yet; try a call next week.",
    "{first} downloaded the operations checklist. Low intent for now; added to the newsletter.",
    "Met {first} at the regional operations meetup. Not buying before the next budget cycle.",
  ],
  warm: [
    "Discovery call with {first}. {company} runs scheduling in spreadsheets; the main pain is last-minute changes.",
    "{first} asked for pricing and a reference customer in their industry.",
    "Sent {first} a five-minute walkthrough video. They forwarded it to the rest of the team.",
  ],
  hot: [
    "{first} wants a proposal this week. Budget is approved for this quarter.",
    "Strong demo with {first} and team. Questions were about onboarding time and data import.",
  ],
  "in-contract": [
    "Contract countersigned. Kickoff call booked with {first} for next Tuesday.",
    "Onboarding underway. {first} is the main admin; training scheduled for their leads.",
  ],
};

/* ── Deal notes (newest first per deal) ──────────────────────────── */

const dealNotes: Record<string, SampleNote[]> = {
  "brightwater-dispatch": [
    { daysAgo: 0, owner: 0, text: "Redlines back from Brightwater legal. Only open point is the uptime SLA (99.5% → 99.9%). Approved on the annual plan; revised order form goes out tomorrow." },
    { daysAgo: 6, owner: 0, text: "Quarterly billing for year one approved internally. Added to the proposal." },
    { daysAgo: 15, owner: 0, text: "Demo for eight dispatchers. Concern about offline sync on older scanners; product says fix ships next release." },
  ],
  "arborvale-rollout": [
    { daysAgo: 2, owner: 0, text: "Procurement kicked off the vendor review. Security questionnaire due Friday; insurance certificate requested." },
    { daysAgo: 9, owner: 0, text: "Elena confirmed all nine properties. Pricing at the 300-seat tier with a phased go-live." },
  ],
  "tallis-api": [
    { daysAgo: 0, owner: 0, text: "Sandbox tests passed. Webhooks for stock changes are the last requirement; beta access shared." },
    { daysAgo: 12, owner: 0, text: "Proposal sent: three-year term, 8% discount, annual billing option." },
  ],
  "larkspur-rollout": [
    { daysAgo: 1, owner: 0, text: "Timeline changed: two Austin clinics in week one, then one clinic per month. Success review after month two." },
  ],
  "maplecourt-services": [
    { daysAgo: 1, owner: 3, text: "Board meeting moved to next week, so the close date slips. Champion still positive." },
  ],
  "ostrava-analytics": [
    { daysAgo: 2, owner: 1, text: "Two-week analytics trial live for 12 plant managers. Check-in booked for day 7." },
  ],
  "meridian-transport": [
    { daysAgo: 3, owner: 3, text: "Collecting routes from all campuses. Scoping workshop with transport coordinators next." },
  ],
  "corbel-pilot": [
    { daysAgo: 5, owner: 1, text: "Pilot scope agreed: two lines, night shift, 30 days. Diane wants ROI numbers at the end." },
  ],
  "wrenfield-recall": [
    { daysAgo: 3, owner: 4, text: "Budget approved by Anita. Waiting on the signed order form from their accountant." },
  ],
  "ostrava-renewal": [
    { daysAgo: 8, owner: 1, text: "Signed: three-year renewal. QBR to be scheduled for January." },
  ],
  "kitewing-logs": [
    { daysAgo: 1, owner: 3, text: "Referral from Brightwater. Insurer deadline next month, so this could move fast." },
  ],
};

/* ── Tasks ───────────────────────────────────────────────────────── */

const tasks: SampleTask[] = [
  // Overdue
  { contact: "amara", type: "call", text: "Confirm the 99.9% SLA wording with Amara", dueInDays: -1, owner: 0 },
  { contact: "lena", type: "email", text: "Send the security questionnaire and insurance certificate", dueInDays: -1, owner: 0 },
  { contact: "anita", type: "follow-up", text: "Chase the signed order form", dueInDays: -2, owner: 4 },
  { contact: "ellen", type: "call", text: "Check the new board meeting date", dueInDays: -1, owner: 3 },
  // Today
  { contact: "elena", type: "call", text: "Walk Elena through the phased rollout plan", dueInDays: 0, owner: 0 },
  { contact: "kenji", type: "meeting", text: "Webhooks call with Kenji and our engineer", dueInDays: 0, owner: 0 },
  { contact: "layla", type: "proposal", text: "Send the updated rollout timeline to Layla", dueInDays: 0, owner: 0 },
  { contact: "hannah", type: "follow-up", text: "Get field crew headcount by district", dueInDays: 0, owner: 0 },
  { contact: "rohan", type: "call", text: "Analytics trial check-in", dueInDays: 0, owner: 1 },
  { contact: "sam", type: "email", text: "Send drone-logs pricing", dueInDays: 0, owner: 3 },
  // Tomorrow
  { contact: "ruth", type: "email", text: "Send the quarterly billing schedule", dueInDays: 1, owner: 0 },
  { contact: "ingrid", type: "proposal", text: "Send the three-year option with annual billing", dueInDays: 1, owner: 0 },
  { contact: "martin", type: "demo", text: "Night-shift scanner demo", dueInDays: 1, owner: 1 },
  { contact: "marcus", type: "meeting", text: "Scoping workshop with transport coordinators", dueInDays: 1, owner: 3 },
  // Later this week and beyond
  { contact: "ben", type: "call", text: "Offline-mode Q&A for the scanners", dueInDays: 2, owner: 0 },
  { contact: "amara", type: "meeting", text: "Contract signature call", dueInDays: 3, owner: 0 },
  { contact: "grant", type: "email", text: "Share onboarding plan for the 25 new seats", dueInDays: 4, owner: 0 },
  { contact: "travis", type: "call", text: "Intro call about field operations", dueInDays: 9, owner: 0 },
  { contact: "samuel", type: "call", text: "Check in on the pilot clinic", dueInDays: 14, owner: 0 },
  { contact: "carmen", type: "demo", text: "Dispatch demo for install crew leads", dueInDays: 3, owner: 2 },
  { contact: "molly", type: "follow-up", text: "Answer the tank-planning questions", dueInDays: 2, owner: 4 },
  { contact: "julian", type: "call", text: "Discovery follow-up", dueInDays: 5, owner: 1 },
  { contact: "caroline", type: "email", text: "Send the property-management case study", dueInDays: 6, owner: 2 },
  { contact: "henrik", type: "meeting", text: "Proposal walkthrough", dueInDays: 7, owner: 1 },
  { contact: "darnell", type: "email", text: "Send the month-to-month pricing one-pager", dueInDays: 8, owner: 3 },
  { contact: "yuki", type: "follow-up", text: "Book the lab scheduling demo", dueInDays: 10, owner: 1 },
  { contact: "erik", type: "email", text: "Send the inventory trial invite", dueInDays: 12, owner: 2 },
  { contact: "rohan", type: "meeting", text: "Plan the January QBR", dueInDays: 45, owner: 1 },
  // Done recently
  { contact: "amara", type: "call", text: "Pricing call with Amara and Ruth", dueInDays: -6, owner: 0, doneDaysAgo: 6 },
  { contact: "elena", type: "email", text: "Send the site-visit summary", dueInDays: -8, owner: 0, doneDaysAgo: 8 },
  { contact: "kenji", type: "demo", text: "API sandbox walkthrough", dueInDays: -4, owner: 0, doneDaysAgo: 4 },
  { contact: "layla", type: "meeting", text: "Pilot results review", dueInDays: -9, owner: 0, doneDaysAgo: 9 },
  { contact: "hannah", type: "call", text: "Intro call with Hannah", dueInDays: -5, owner: 0, doneDaysAgo: 5 },
  { contact: "rohan", type: "call", text: "Renewal terms", dueInDays: -3, owner: 1, doneDaysAgo: 3 },
  { contact: "ivy", type: "email", text: "Send the wholesale portal mockups", dueInDays: -2, owner: 4, doneDaysAgo: 2 },
  { contact: "anita", type: "follow-up", text: "Budget approval", dueInDays: -3, owner: 4, doneDaysAgo: 3 },
];

export const sample = {
  team,
  tags,
  companies,
  contacts,
  deals,
  contactNotes,
  noteTemplates,
  dealNotes,
  tasks,
};

export type Sample = typeof sample;
