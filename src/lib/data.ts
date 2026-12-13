// Demo/sample data for phase 1 — replaced by real Firestore data in phase 2.
export type Creator = {
  id: string; name: string; category: string; location: string;
  followers: string; reach: string; fromPrice: number; rating: number;
  jobs: number; platforms: string[]; verified: boolean; hue: number; tagline: string;
};

export const creators: Creator[] = [
  { id: "demo-1", name: "Rahim Uddin", category: "Comedy & Entertainment", location: "Dhaka", followers: "1.2M", reach: "4.8M", fromPrice: 3000, rating: 4.9, jobs: 86, platforms: ["Facebook", "TikTok", "YouTube"], verified: true, hue: 261, tagline: "Short comedy videos with natural logo placement for local brands." },
  { id: "demo-2", name: "Fatema Akter", category: "Beauty & Fashion", location: "Chattogram", followers: "860K", reach: "2.9M", fromPrice: 2500, rating: 4.8, jobs: 64, platforms: ["Facebook", "Instagram", "TikTok"], verified: true, hue: 320, tagline: "Beauty routines and fashion hauls your customers actually watch." },
  { id: "demo-3", name: "Tanvir Hasan", category: "Tech & Gadgets", location: "Dhaka", followers: "540K", reach: "1.7M", fromPrice: 2000, rating: 4.9, jobs: 52, platforms: ["YouTube", "Facebook"], verified: true, hue: 210, tagline: "Honest gadget reviews in Bangla, logo on every video." },
  { id: "demo-4", name: "Sharmin Sultana", category: "Food & Cooking", location: "Khulna", followers: "720K", reach: "2.4M", fromPrice: 1800, rating: 4.7, jobs: 71, platforms: ["Facebook", "YouTube", "TikTok"], verified: false, hue: 24, tagline: "Home-style recipes with your brand in every kitchen scene." },
  { id: "demo-5", name: "Ariful Islam", category: "Sports & Fitness", location: "Sylhet", followers: "390K", reach: "1.1M", fromPrice: 1500, rating: 4.8, jobs: 38, platforms: ["TikTok", "Facebook", "Instagram"], verified: true, hue: 150, tagline: "Cricket and fitness clips that travel fast across BD feeds." },
  { id: "demo-6", name: "Nusrat Jahan", category: "Education", location: "Rajshahi", followers: "610K", reach: "1.9M", fromPrice: 1700, rating: 5.0, jobs: 47, platforms: ["YouTube", "Facebook"], verified: true, hue: 280, tagline: "Study tips students trust — clean, family-safe promotion." },
  { id: "demo-7", name: "Kamal Hossain", category: "Village & Lifestyle", location: "Barishal", followers: "2.1M", reach: "7.6M", fromPrice: 4500, rating: 4.9, jobs: 112, platforms: ["Facebook", "TikTok", "YouTube"], verified: true, hue: 90, tagline: "Village life stories with massive rural reach." },
  { id: "demo-8", name: "Priya Das", category: "Music & Dance", location: "Dhaka", followers: "980K", reach: "3.3M", fromPrice: 2800, rating: 4.8, jobs: 59, platforms: ["TikTok", "Instagram", "YouTube"], verified: false, hue: 345, tagline: "Trending dance and cover songs, logo front and centre." },
  { id: "demo-9", name: "Mehedi Rabbi", category: "Business & Finance", location: "Dhaka", followers: "310K", reach: "940K", fromPrice: 2200, rating: 4.9, jobs: 33, platforms: ["YouTube", "Facebook"], verified: true, hue: 190, tagline: "Small-business advice for owners who buy." },
];

export const categories = [
  { icon: "🎭", name: "Comedy & Entertainment", count: 48, desc: "Funny skits and viral shorts that carry your logo everywhere." },
  { icon: "💄", name: "Beauty & Fashion", count: 36, desc: "Makeup, skincare and fashion creators with loyal buyers." },
  { icon: "🍛", name: "Food & Cooking", count: 29, desc: "Recipe and restaurant creators for food brands." },
  { icon: "📱", name: "Tech & Gadgets", count: 24, desc: "Reviews and unboxings for phones, apps and gadgets." },
  { icon: "🏏", name: "Sports & Fitness", count: 21, desc: "Cricket, football and fitness audiences across BD." },
  { icon: "📚", name: "Education", count: 19, desc: "Teachers and study creators students trust." },
  { icon: "🌾", name: "Village & Lifestyle", count: 27, desc: "Rural life content with huge organic reach." },
  { icon: "🎵", name: "Music & Dance", count: 22, desc: "Singers and dancers riding every trend." },
];

export type Campaign = {
  id: string; title: string; brand: string; category: string; budget: number;
  creatorsNeeded: number; applied: number; deadline: string; desc: string; funded: boolean;
};

// Demo campaigns — sample numbers only, owner rates not locked yet.
export const campaigns: Campaign[] = [
  { id: "demo-c1", title: "Logo promotion for a new tea brand", brand: "Demo Brand", category: "Food & Cooking", budget: 100000, creatorsNeeded: 50, applied: 37, deadline: "7 days left", desc: "Place our logo in your regular videos for 30 days. Payment per million verified views, proof with live link and screenshot.", funded: true },
  { id: "demo-c2", title: "Eid campaign — fashion page promotion", brand: "Demo Fashion", category: "Beauty & Fashion", budget: 60000, creatorsNeeded: 30, applied: 18, deadline: "12 days left", desc: "Fashion and beauty creators wanted for an Eid-season logo placement campaign on Facebook and TikTok.", funded: true },
  { id: "demo-c3", title: "Mobile app launch — tech creators", brand: "Demo App", category: "Tech & Gadgets", budget: 80000, creatorsNeeded: 25, applied: 9, deadline: "20 days left", desc: "Tech reviewers to feature our app logo and a short mention in upcoming videos.", funded: false },
];

export const faqs = [
  { q: "How does logo promotion work?", a: "A brand creates a campaign, creators apply, and approved creators place the brand logo in their videos. Views are verified from the live post link, and payment is released after approval." },
  { q: "How do creators get paid?", a: "Earnings collect in your wallet on the platform. You can withdraw to bKash, Nagad, Rocket, Upay or bank once you reach the minimum withdrawal amount." },
  { q: "Is my payment safe as a brand?", a: "Campaign money is held by the platform first. Creators are paid only after the work is delivered and approved, so you never pay for work you did not receive." },
  { q: "How do I become a verified creator?", a: "Complete your profile, add your social accounts and portfolio, then submit for verification. Our team reviews and approves verified profiles with a badge." },
  { q: "Which platforms are supported?", a: "Facebook, TikTok, YouTube and Instagram creators can all join. Brands can filter creators by platform, category, location and followers." },
];
