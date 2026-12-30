export const bakeryRequest = `I need a website for my bakery, Golden Crumb. We want it to feel warm and modern, and it should be easy for people to find us. We need a page about our story, a menu with our popular items, and somewhere people can order cakes for pickup. It should work well on phones. Maybe add a blog later if it makes sense. We open in about six weeks.`;

export const examples = [
  {
    title: "Bakery website",
    category: "Website",
    text: bakeryRequest,
    icon: "cake",
  },
  {
    title: "Mobile application",
    category: "App",
    text: "We need an app for our local fitness community. Members should be able to book classes and see the schedule. It should feel simple and work on iPhone and Android. We may want payments too, but we're not sure how that should work yet. We'd love to launch before summer.",
    icon: "smartphone",
  },
  {
    title: "Portfolio website",
    category: "Portfolio",
    text: "I’m a freelance photographer and need a portfolio site that feels editorial and bold. I want to show my best work by project, have an about page, and make it easy for art directors to contact me. It needs to look great on mobile. I’d like it live before my exhibition in May.",
    icon: "briefcase",
  },
];

export const templates = [
  { title: "Business website", category: "Website", text: "We need a professional website for our small business. We want visitors to understand our services and contact us. Please make it modern and easy to use. We also need a mobile-friendly layout. The deadline is not confirmed yet." },
  { title: "E-commerce website", category: "Commerce", text: "We are launching an online store for handmade products. We need product pages, shopping cart, checkout and customer accounts. We are unsure whether to support international shipping or use a specific payment provider." },
  { title: "Portfolio website", category: "Portfolio", text: "I am a freelance designer looking for a bold portfolio website. I need selected work, an about page and a contact form. I have several projects but have not chosen the final case studies or supplied final copy." },
  { title: "Mobile application", category: "App", text: "We want a mobile app for scheduling local community events. Members should browse events, register and receive reminders. We need iOS and Android, but the budget and launch date have not been decided." },
  { title: "SaaS application", category: "Software", text: "We need an MVP for a project management SaaS. Core users should create projects, assign tasks and view progress. We have not decided on authentication, integrations or reporting features." },
  { title: "Digital marketing project", category: "Marketing", text: "We need a campaign for a new regional restaurant opening. It should include social media content and a launch promotion. We need to reach local customers, but the budget and channel mix are not confirmed." },
  { title: "Student academic project", category: "Education", text: "Our student team needs a presentation and prototype for a campus study-room booking system. It should explain the problem, show core screens and include a working demonstration. We have five weeks, but no agreed evaluation criteria." },
];

export type BriefStatus = "Ready" | "In review" | "Draft";
export type BriefRecord = { title: string; type: string; updated: string; status: BriefStatus };
export const sampleBriefs: BriefRecord[] = [
  { title: "Golden Crumb Bakery Website", type: "Website", updated: "Today", status: "Ready" },
  { title: "Fitness community app", type: "Mobile app", updated: "Yesterday", status: "In review" },
  { title: "Photography portfolio", type: "Portfolio", updated: "Oct 18", status: "Draft" },
];
