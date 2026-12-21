export type Project = { type: string; name: string; description: string; href: string; platform?: boolean };

/** Live client sites and Mackdish products. Keep descriptions to what a visitor can check on the site. */
export const projects: Project[] = [
  { type: "E-commerce", name: "Intech Computer Shop", description: "An online electronics store with a product catalogue, cart, M-Pesa STK push checkout, order tracking and Nairobi delivery flow.", href: "https://intechcomputershop.co.ke" },
  { type: "Property software", name: "Oscarinno", description: "A property management platform for landlords, caretakers and tenants, with listings, rent and arrears tracking, maintenance requests and occupancy updates.", href: "https://oscarinno.com", platform: true },
  { type: "Construction software", name: "BuildTrack 360", description: "A platform for tracking construction projects and the work around them.", href: "https://buildtrack360.co.ke", platform: true },
  { type: "Education", name: "Mango Secondary School", description: "A school website presenting the institution, its information and its community.", href: "https://mangosecondaryschool.co.ke" },
  { type: "Real estate", name: "Jatitosa Properties", description: "A property website for showing listings and receiving enquiries.", href: "https://jatitosaproperties.co.ke" },
  { type: "Technology / ICT", name: "Clisanco Technologies", description: "A company website presenting digital services, software, ICT and training.", href: "https://clisancotechnologies.org" },
  { type: "Corporate website", name: "Unify Gents Group", description: "A corporate website with business information and one clear contact point.", href: "https://unifygentsgroup.co.ke" },
  { type: "Corporate website", name: "JNB Royal", description: "A corporate website presenting the organisation and its services.", href: "https://jnbroyal.co.ke" },
  { type: "Business website", name: "Wotetti", description: "A business website presenting the organisation and its services online.", href: "https://wotetti.top" },
  { type: "Community / Non-profit", name: "Yricbo", description: "A website for a Kisumu-based organisation working in education, technology training, mentorship and livelihoods.", href: "https://yricbo.com" },
  { type: "Student community", name: "JOOUST Welfare", description: "A platform for student welfare information and community updates.", href: "https://jooustwelfare.top", platform: true },
  { type: "Church website", name: "Wotesda Central Church", description: "A church website for sharing ministry information with its congregation.", href: "https://wotesdacentralchurch.top" },
  { type: "Church website", name: "Wotesda Church", description: "A church website for ministry updates and community information.", href: "https://wotesdachurch.top" },
];

export function pickProjects(...names: string[]): Project[] {
  return names.flatMap((name) => projects.filter((project) => project.name === name));
}

export function getScreenshotUrl(url: string) {
  return `https://image.thum.io/get/width/1200/crop/700/noanimate/${url}`;
}
