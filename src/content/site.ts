import { Bot, Braces, Building2, ChartNoAxesCombined, Code2, GraduationCap, Megaphone, Search, ShoppingBag, Store, Target, Workflow, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; to: string };
export type Service = { title: string; description: string; to: string; icon: LucideIcon; tags: string[] };

export const contact = {
  phone: "0705 186 502",
  phoneHref: "tel:+254705186502",
  whatsapp: "https://wa.me/254705186502",
  email: "support@mackdish.store",
  address: "Kimathi Street, Nairobi CBD",
  hours: "Mon–Fri 8:00am–6:00pm, Sat 9:00am–1:00pm",
};

export const navigation: NavItem[] = [
  { label: "Services", to: "/services" },
  { label: "TradeMall Ads", to: "/trademall-ads" },
  { label: "Work", to: "/case-studies" },
  { label: "Pricing", to: "/pricing" },
  { label: "About", to: "/about" },
  { label: "Insights", to: "/insights" },
];

export const services: Service[] = [
  { title: "Digital Marketing", description: "Social media, content and campaigns planned around one thing: useful enquiries.", to: "/digital-marketing", icon: Megaphone, tags: ["Social media", "Content", "Lead generation"] },
  { title: "SEO", description: "Help customers find you on Google Search and Maps when they are already looking.", to: "/seo", icon: Search, tags: ["Local SEO", "Technical SEO", "Google Business"] },
  { title: "Paid Advertising", description: "Meta, Google and TradeMall adverts, with a page to land on and tracking from day one.", to: "/advertising", icon: Target, tags: ["Meta", "Google", "TradeMall"] },
  { title: "Web Development", description: "Fast business websites and online shops that explain, sell and take payment.", to: "/web-development", icon: Code2, tags: ["Websites", "E-commerce", "Landing pages"] },
  { title: "Software Development", description: "Stock, property, school and customer systems built around how your team works.", to: "/software-development", icon: Braces, tags: ["SaaS", "Dashboards", "APIs"] },
  { title: "Automation & AI", description: "Take repeated copying, reminders and reports off your team's desk.", to: "/automation-ai", icon: Bot, tags: ["Automation", "AI", "Integrations"] },
];

export const growthStages = [
  { title: "Get found", description: "Show up where a customer is looking or scrolling.", items: ["Google", "Meta", "SEO", "TradeMall"] },
  { title: "Give them a reason", description: "Make the offer, proof and next step obvious.", items: ["Content", "Offers", "Landing pages", "Product pages"] },
  { title: "Make contact easy", description: "Turn interest into a conversation or transaction.", items: ["WhatsApp", "Phone", "Forms", "Checkout"] },
  { title: "Follow up", description: "Do not lose people who were interested but not ready.", items: ["WhatsApp", "Email", "Remarketing", "CRM"] },
  { title: "Learn", description: "Use real enquiries and sales to improve the next campaign.", items: ["Leads", "Conversions", "Ad data", "Analytics"] },
];

export const industries = [
  { title: "Retail & hardware", description: "Show stock and prices online, take orders on WhatsApp or M-Pesa, and keep the count right.", icon: Store, example: "Intech Computer Shop", to: "/web-development", linkLabel: "Websites and online shops" },
  { title: "Education", description: "Answer parents' questions about admissions, fees and dates before they have to call.", icon: GraduationCap, example: "Mango Secondary School", to: "/digital-marketing", linkLabel: "Marketing for admissions" },
  { title: "Property", description: "Get listings seen, capture every enquiry, and keep track of tenants, rent and repairs.", icon: Building2, example: "Oscarinno", to: "/software-development", linkLabel: "Property software" },
  { title: "E-commerce", description: "Clear product pages, simple checkout and adverts that lead to the right item.", icon: ShoppingBag, example: "Intech Computer Shop", to: "/advertising", linkLabel: "Adverts for online shops" },
];

export const articles = [
  { slug: "generate-more-customers-online", category: "Business Growth", title: "How Kenyan Businesses Can Generate More Customers Online", excerpt: "A practical look at the path from being seen to getting a useful enquiry." },
  { slug: "small-business-digital-marketing-budget", category: "Digital Marketing", title: "How Much Should a Small Business Spend on Digital Marketing?", excerpt: "Set a marketing budget around commercial goals instead of copying someone else's number." },
  { slug: "facebook-ads-vs-google-ads-kenya", category: "Advertising", title: "Facebook Ads vs Google Ads for Kenyan Businesses", excerpt: "Understand discovery versus search intent and where each channel fits." },
  { slug: "more-whatsapp-enquiries", category: "Conversion", title: "How to Get More WhatsApp Enquiries", excerpt: "Fix the journey between seeing an advert and starting a useful sales conversation." },
  { slug: "local-seo-kenyan-businesses", category: "SEO", title: "How Local SEO Can Help Kenyan Businesses", excerpt: "The practical foundations behind local discovery and Google Business visibility." },
  { slug: "how-trademall-advertising-works", category: "TradeMall", title: "How TradeMall Advertising Works", excerpt: "Where TradeMall fits alongside search, social and direct-response campaigns." },
];
