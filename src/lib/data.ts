// Demo/sample data for phase 1 — replaced by real Firestore data in phase 2.
import type { RightsMap } from "@/lib/proof";
import type { PortfolioItem } from "@/lib/showcase";
import type { AssetPack } from "@/lib/control";
export type Creator = {
  id: string; name: string; category: string; location: string;
  followers: string; reach: string; fromPrice: number; rating: number;
  jobs: number; platforms: string[]; verified: boolean; hue: number; tagline: string; username?: string; avgViews?: number; bio?: string; packages?: {name:string;price:number;days:number;desc:string;rights?:RightsMap;revisions?:number}[]; portfolio?: PortfolioItem[];
};

export const creators: Creator[] = [
  { id: "demo-1", username: "rahimuddin", name: "Rahim Uddin", category: "Comedy & Entertainment", location: "Dhaka", followers: "1.2M", reach: "4.8M", fromPrice: 25, rating: 4.9, jobs: 86, platforms: ["Facebook", "TikTok", "YouTube"], verified: true, hue: 261, avgViews: 420000, tagline: "Short comedy videos with natural logo placement for local brands." },
  { id: "demo-2", username: "fatemaakter", name: "Fatema Akter", category: "Beauty & Fashion", location: "Chattogram", followers: "860K", reach: "2.9M", fromPrice: 20, rating: 4.8, jobs: 64, platforms: ["Facebook", "Instagram", "TikTok"], verified: true, hue: 320, avgViews: 260000, tagline: "Beauty routines and fashion hauls your customers actually watch." },
  { id: "demo-3", username: "tanvirhasan", name: "Tanvir Hasan", category: "Tech & Gadgets", location: "Dhaka", followers: "540K", reach: "1.7M", fromPrice: 15, rating: 4.9, jobs: 52, platforms: ["YouTube", "Facebook"], verified: true, hue: 210, avgViews: 150000, tagline: "Honest gadget reviews in Bangla, logo on every video." },
  { id: "demo-4", username: "sharminsultana", name: "Sharmin Sultana", category: "Food & Cooking", location: "Khulna", followers: "720K", reach: "2.4M", fromPrice: 15, rating: 4.7, jobs: 71, platforms: ["Facebook", "YouTube", "TikTok"], verified: false, hue: 24, avgViews: 210000, tagline: "Home-style recipes with your brand in every kitchen scene." },
  { id: "demo-5", username: "arifulislam", name: "Ariful Islam", category: "Sports & Fitness", location: "Sylhet", followers: "390K", reach: "1.1M", fromPrice: 12, rating: 4.8, jobs: 38, platforms: ["TikTok", "Facebook", "Instagram"], verified: true, hue: 150, avgViews: 98000, tagline: "Cricket and fitness clips that travel fast across BD feeds." },
  { id: "demo-6", username: "nusratjahan", name: "Nusrat Jahan", category: "Education", location: "Rajshahi", followers: "610K", reach: "1.9M", fromPrice: 14, rating: 5.0, jobs: 47, platforms: ["YouTube", "Facebook"], verified: true, hue: 280, avgViews: 170000, tagline: "Study tips students trust — clean, family-safe promotion." },
  { id: "demo-7", username: "kamalhossain", name: "Kamal Hossain", category: "Village & Lifestyle", location: "Barishal", followers: "2.1M", reach: "7.6M", fromPrice: 35, rating: 4.9, jobs: 112, platforms: ["Facebook", "TikTok", "YouTube"], verified: true, hue: 90, avgViews: 680000, tagline: "Village life stories with massive rural reach." },
  { id: "demo-8", username: "priyadas", name: "Priya Das", category: "Music & Dance", location: "Dhaka", followers: "980K", reach: "3.3M", fromPrice: 22, rating: 4.8, jobs: 59, platforms: ["TikTok", "Instagram", "YouTube"], verified: false, hue: 345, avgViews: 300000, tagline: "Trending dance and cover songs, logo front and centre." },
  { id: "demo-9", username: "mehedirabbi", name: "Mehedi Rabbi", category: "Business & Finance", location: "Dhaka", followers: "310K", reach: "940K", fromPrice: 18, rating: 4.9, jobs: 33, platforms: ["YouTube", "Facebook"], verified: true, hue: 190, avgViews: 84000, tagline: "Small-business advice for owners who buy." },
];

export const categories = [
  { icon: "🎭", name: "Comedy & Entertainment", count: 48, desc: "Funny skits and viral shorts that carry your logo everywhere." },
  { icon: "💄", name: "Beauty & Fashion", count: 36, desc: "Makeup, skincare and fashion creators with loyal buyers." },
  { icon: "🍛", name: "Food & Cooking", count: 29, desc: "Recipe and restaurant creators for food brands." },
  { icon: "📱", name: "Tech & Gadgets", count: 24, desc: "Reviews and unboxings for phones, apps and gadgets." },
  { icon: "🏏", name: "Sports & Fitness", count: 21, desc: "Cricket, football and fitness audiences across BD." },
  { icon: "📚", name: "Education", count: 19, desc: "Teachers and study creators students trust." },
  { icon: "🌾", name: "Village & Lifestyle", count: 27, desc: "Rural life content with huge organic reach." },
  { icon: "💼", name: "Business & Finance", count: 14, desc: "Business, finance and entrepreneurship creators owners trust." },
  { icon: "🎵", name: "Music & Dance", count: 22, desc: "Singers and dancers riding every trend." },
];

export type Campaign = {
  id: string; title: string; brand: string; category: string; budget: number;
  creatorsNeeded: number; applied: number; selected?: number; deadline: string; deadlineDays?: number; desc: string; funded: boolean; ratePerMillion?: number; brandUid?: string; platform?: string; status?: string; deadlineDate?: string; rights?: RightsMap; assetPack?: AssetPack;
};

// Demo campaigns — sample numbers only, owner rates not locked yet.
export const campaigns: Campaign[] = [
  { id: "demo-c1", title: "Logo promotion for a new tea brand", brand: "Tea brand", category: "Food & Cooking", budget: 2500, ratePerMillion: 20, creatorsNeeded: 50, applied: 37, selected: 21, deadline: "7 days left", deadlineDays: 7, desc: "Place our logo in your regular videos for 30 days. Payment per 1M counted views, proof with live link and screenshot.", funded: true, platform: "Facebook · TikTok · YouTube" },
  { id: "demo-c2", title: "Eid campaign — fashion page promotion", brand: "Fashion brand", category: "Beauty & Fashion", budget: 1140, ratePerMillion: 20, creatorsNeeded: 30, applied: 18, selected: 12, deadline: "12 days left", deadlineDays: 12, platform: "Facebook · TikTok", desc: "Fashion and beauty creators wanted for an Eid-season logo placement campaign on Facebook and TikTok.", funded: true },
  { id: "demo-c3", title: "Mobile app launch — tech creators", brand: "Mobile app", category: "Tech & Gadgets", budget: 625, ratePerMillion: 32, creatorsNeeded: 25, applied: 9, selected: 4, deadline: "20 days left", deadlineDays: 20, platform: "YouTube · Facebook", desc: "Tech reviewers to feature our app logo and a short mention in upcoming videos.", funded: false },
];

// Canonical money (Iteration 92): ONE definition everywhere —
// Browse max cap = budget/creatorsNeeded; Applications budget and
// Orders max cap read the same cap, accrued never exceeds it, and
// Active jobs = active orders (in progress/proof/revision/dispute).
// i217 rounds20-28 demo honesty invariant: sample campaigns are
// never Active, never accept applications, never show live urgency.
export const isSampleCampaign217 = (c: Pick<Campaign, "id">) => c.id.startsWith("demo-");
export const campaignMaxCap = (c: Pick<Campaign, "budget" | "creatorsNeeded">) =>
  Math.round(c.budget / Math.max(1, c.creatorsNeeded));
export const campaignRate = (c: Campaign) => c.ratePerMillion ?? campaignMaxCap(c);
export const accruedFor = (counted: number, rate: number, cap: number) =>
  Math.min(cap, (counted / 1_000_000) * rate);
export const isActiveOrderStatus = (status: string) =>
  !/paid|complete|cancel|reject|approved|pending payment/i.test(status);
export const activeOrderCount = (statuses: string[]) =>
  statuses.filter(isActiveOrderStatus).length;
// Iteration 94: applications received never fill slots — only selected
// promoters do. One slots definition + one absolute deadline everywhere.
export const slotsRemaining = (c: Pick<Campaign, "creatorsNeeded" | "selected">) =>
  Math.max(0, c.creatorsNeeded - (c.selected ?? 0));
export const campaignDeadlineDays = (c: Pick<Campaign, "deadline" | "deadlineDays">) =>
  c.deadlineDays ?? (parseInt(c.deadline) || 999);
// Iteration 95: ONE deadline format everywhere (campaigns, applications,
// orders list, order room, delivery panel) — date + time + timezone.
export const deadlineLabel95 = (d: Date | string) => {
  const base = typeof d === "string" ? new Date(d) : d;
  if (isNaN(base.getTime())) return String(d);
  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(base);
  return `${date}, 11:59 PM Asia/Dhaka`;
};
export const campaignDeadlineLabel = (c: Pick<Campaign, "deadline" | "deadlineDays" | "deadlineDate">) => {
  const days = campaignDeadlineDays(c);
  const base = c.deadlineDate ? new Date(c.deadlineDate) : new Date(Date.now() + days * 86400000);
  return deadlineLabel95(base);
};

export const faqs = [
  { q: "How does logo promotion work?", a: "A brand creates a campaign, creators apply, and approved creators place the brand logo in their videos. Views are counted from the live post link, and release follows approval or a dispute decision." },
  { q: "How do creators get paid?", a: "Earnings collect in your wallet on the platform. You can withdraw in US dollars ($) to bKash, Nagad or Binance once you reach the minimum withdrawal amount." },
  { q: "Is my payment safe as a brand?", a: "Campaign money is held by the platform first. Release follows approval or a dispute decision under the Terms and evidence review." },
  { q: "How do I become a verified creator?", a: "Complete your profile, add your social accounts and portfolio, then submit for verification. Our team reviews and approves verified profiles with a badge." },
  { q: "Which platforms are supported?", a: "Facebook, TikTok, YouTube and Instagram creators can all join. Brands can filter creators by platform, category, location and followers." },
];

// Demo packages/reviews/orders (sample data, replaced by Firestore data later).
export type Pkg={id:string;name:string;price:number;days:number;desc:string;features:string[];rights?:RightsMap;revisions?:number};
export const packagesFor=(c:Creator):Pkg[]=>[
 {id:"basic",name:"Basic Logo Placement",price:c.fromPrice,days:3,desc:"Your logo on screen in 1 regular video, pinned comment mention.",features:["1 video logo placement","Pinned comment","Live link proof","Views report"]},
 {id:"standard",name:"Standard Promotion",price:Math.round(c.fromPrice*1.8),days:5,desc:"Logo + verbal mention in 2 videos across 7 days.",features:["2 videos, logo + mention","Story/post share","Live link proof","Views report"]},
 {id:"premium",name:"Premium Campaign",price:Math.round(c.fromPrice*3.2),days:10,desc:"Dedicated segment, logo throughout, 4 videos in 30 days.",features:["4 videos, dedicated segment","Logo throughout","Priority delivery","Full views dashboard"]},
];
export const reviews=[
 {name:"Brand owner",stars:5,text:"Logo placement was natural and views report matched the live links exactly.",when:"2 weeks ago"},
 {name:"Shop owner",stars:5,text:"Delivered on time, proof link shared the same day. Will hire again.",when:"1 month ago"},
 {name:"App team",stars:4,text:"Good reach for the price. Communication through the order room was easy.",when:"2 months ago"},
];
export const paymentMethods=["bKash","Nagad","Binance"];
export const demoOrders=[
 {id:"ORD-1001",campaignId:"demo-c1",title:"Logo placement — tea brand campaign",with:"Tea brand",status:"In progress",amount:50,due:"2 days",dueDays:2,ratePerMillion:20,countedViews:1250000,proofLink:""},
 {id:"ORD-1002",campaignId:"demo-c2",title:"Standard promotion — fashion Eid post",with:"Fashion brand",status:"Proof submitted",amount:38,due:"Awaiting approval",dueDays:5,ratePerMillion:20,countedViews:1900000,proofLink:"https://facebook.com/demo/videos/1002"},
 {id:"ORD-1003",campaignId:"demo-c3",title:"Basic placement — gadget review",with:"Mobile app",status:"Paid",amount:25,due:"Paid",dueDays:-3,ratePerMillion:32,countedViews:781250,proofLink:"https://youtube.com/watch?v=demo1003"},
];
export const demoApplications=[
 {id:"APP-201",campaignId:"demo-c1",campaign:"Logo promotion for a new tea brand",status:"Shortlisted",price:50,when:"Yesterday",pitch:"Daily tea-time videos, logo bottom-right in every post."},
 {id:"APP-202",campaignId:"demo-c2",campaign:"Eid campaign — fashion page promotion",status:"Selected",price:38,when:"2 days ago",pitch:"Eid outfit videos with logo placement and pinned comment."},
 {id:"APP-203",campaignId:"demo-c3",campaign:"Mobile app launch — tech creators",status:"Paid",price:25,when:"3 days ago",pitch:"App review video with logo and short mention."},
];
export const demoThreads=[
 {id:"t1",name:"Tea brand",last:"Please share the live link once posted 🙏",when:"10:24 AM",unread:2},
 {id:"t2",name:"Fashion brand",last:"Eid post looks great, approving today.",when:"Yesterday",unread:0},
 {id:"t3",name:"Support",last:"Your verification is under review.",when:"Mon",unread:1},
];
export const demoNotifications=[
 {icon:"✅",text:"Proof approved — $38 moved to available balance",when:"2h ago"},
 {icon:"📨",text:"You were shortlisted for the tea brand campaign",when:"Yesterday"},
 {icon:"✔",text:"Verification review started by admin",when:"2 days ago"},
 {icon:"💰",text:"Payout method reminder: add bKash to withdraw",when:"3 days ago"},
];

export const badgeCls=(s:string)=>/complete|paid|approved|shortlist|funded/i.test(s)?"badge green":/progress|review|pending|funding|applied/i.test(s)?"badge amber":"badge gray";

export const districts = ["Dhaka","Chattogram","Khulna","Rajshahi","Barishal","Sylhet","Rangpur","Mymensingh","Cumilla","Narayanganj","Gazipur","Cox's Bazar","Jashore","Bogura","Dinajpur","Tangail","Faridpur","Noakhali","Kushtia","Pabna"];
export const thanas: Record<string,string[]> = {
  Dhaka:["Mirpur","Uttara","Dhanmondi","Mohammadpur","Gulshan","Banani","Motijheel","Jatrabari","Savar","Keraniganj"],
  Chattogram:["Kotwali","Pahartali","Halishahar","Patiya","Sitakunda","Hathazari"],
  Khulna:["Sonadanga","Khalishpur","Daulatpur","Bagerhat Sadar"],
  Rajshahi:["Boalia","Motihar","Paba","Bagha"],
  Barishal:["Kotwali","Bakerganj","Babuganj"],
  Sylhet:["Kotwali","Beanibazar","Golapganj","Osmani Nagar"],
};
export const slugify=(s:string)=>s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const fmtViews=(n?:number)=>!n?"—":n>=1000000?(n/1000000).toFixed(1)+"M":Math.round(n/1000)+"K";
export const pricePerMillion=(c:Creator)=>c.avgViews?Math.round(c.fromPrice/(c.avgViews/1000000)):null;

/** Single source for every public count — derived from the actual data shown,
 *  never inflated. All surfaces must read from here. */
export const SITE_STATS = {
  demoCreators: creators.length,
  demoCampaigns: campaigns.length,
  categories: categories.length,
  districtsWelcome: 64,
} as const;
