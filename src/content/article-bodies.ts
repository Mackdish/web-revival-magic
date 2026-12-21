export type ArticleSection = { heading: string; paragraphs?: string[]; list?: string[] };
export type ArticleBody = { intro: string; sections: ArticleSection[]; next: { label: string; to: string } };

export const articleBodies: Record<string, ArticleBody> = {
  "generate-more-customers-online": {
    intro: "Most businesses that say they need more customers already get some attention online. People see a post, ask for the price and go quiet. Before you pay for more attention, find out where the people you already reach are dropping off.",
    sections: [
      { heading: "Follow one customer from start to finish", paragraphs: ["Take your phone and pretend you have never heard of your business. Search for what you sell, open your page, and try to buy or ask a question. Write down every point where you have to wait, guess or ask."], list: ["Can you find the business without typing its exact name?", "Is there a price, or at least a starting price?", "Is it clear where you are and when you open?", "Does the WhatsApp or call button reach someone who replies?"] },
      { heading: "Fix the last step first", paragraphs: ["It is tempting to begin with more posts or adverts. Start at the other end. If replies take six hours, doubling your reach only doubles the number of people left waiting.", "Decide who answers enquiries, how quickly, and what they say. Save short replies for your most common questions, with the price, the location and a question that moves the sale forward, such as \"Shall I reserve one for you today?\""] },
      { heading: "Give each channel one job", list: ["Google Business Profile: help nearby people find, trust and reach you.", "Facebook, Instagram and TikTok: show what you sell to people who were not searching.", "Website: answer the questions people ask before they buy.", "WhatsApp: finish the conversation.", "Paid adverts: send more people into a path that already works."] },
      { heading: "Count enquiries, not likes", paragraphs: ["For one month, ask every new customer how they found you and write it down. A notebook is enough. Compare three numbers for each channel: enquiries, sales and money spent. The channel with the most followers is often not the one bringing the sales."] },
      { heading: "What to do this week", list: ["Correct your phone number, hours and photos on Google.", "Add prices to your five best-selling products.", "Save quick replies for your three most common questions.", "Start the notebook."] },
    ],
    next: { label: "See our digital marketing service", to: "/digital-marketing" },
  },
  "small-business-digital-marketing-budget": {
    intro: "There is no correct percentage that fits every business. A useful budget starts with what a new customer is worth to you and how many more you can serve.",
    sections: [
      { heading: "Start with the profit on one sale", paragraphs: ["Suppose you make KSh 3,000 profit on a typical sale. If you are willing to spend a third of that to win a new customer, your limit is KSh 1,000 per customer. To win 10 extra customers, the most you should spend is KSh 10,000.", "Use your own numbers here. If customers come back often, you can afford to spend more to win the first sale."] },
      { heading: "Separate the two costs", paragraphs: ["Marketing has a media cost and a work cost. Media is what you pay Meta, Google or another network to show adverts. Work is planning, design, writing, replying and reporting, whether you do it or pay someone.", "Ask any agency to show these separately. At Mackdish, management fees and advertising spend are always listed apart."] },
      { heading: "Spend in this order", list: ["Free foundations: Google Business Profile, correct contacts, clear prices.", "A place to send people: a website page or a well-organised catalogue.", "Regular content showing real products and answers.", "Paid adverts, once enquiries are being answered well."] },
      { heading: "Test before you scale", paragraphs: ["Choose one offer, one audience and one channel. Agree in advance how much you will spend and what result would make you continue. When the test ends, work out the cost per enquiry and the cost per sale.", "If a test produces enquiries but no sales, look at price, stock and follow-up before blaming the advert."] },
      { heading: "When not to increase the budget", list: ["Enquiries already go unanswered.", "You cannot say how last month's customers found you.", "You do not have the stock or staff to serve more people.", "You would need the money for rent or salaries if the test failed."] },
    ],
    next: { label: "Compare our monthly packages", to: "/pricing" },
  },
  "facebook-ads-vs-google-ads-kenya": {
    intro: "The two platforms meet customers at different moments. Google search adverts reach people who are looking for something now. Facebook and Instagram adverts interrupt people who may want it once they see it.",
    sections: [
      { heading: "Choose Google when people already search for it", paragraphs: ["Think of plumbers, laptop repair, school admissions or car hire. The customer has a need and types it in. Your advert has to match the search and lead to a page that answers it."], list: ["Works best with a clear service and location.", "You choose searches to appear for, and searches to avoid.", "Popular searches cost more because other businesses compete for them."] },
      { heading: "Choose Facebook and Instagram when seeing it creates the demand", paragraphs: ["Fashion, food, furniture, events and new products often sell because someone noticed them. Here the picture or video does most of the work."], list: ["Works best with strong visuals and a simple offer.", "Adverts can open a WhatsApp chat directly.", "Expect more casual questions, so fast replies matter."] },
      { heading: "A quick way to decide", list: ["Would a customer search for this by name? Start with Google.", "Would they want it only after seeing it? Start with Meta.", "Is it urgent? Start with Google.", "Is it visual, new or an impulse buy? Start with Meta."] },
      { heading: "Judge both by the same measure", paragraphs: ["Clicks and reach are not comparable between platforms. Cost per useful enquiry and cost per sale are. Note which platform each enquiry came from, then compare after enough enquiries to see a pattern."] },
      { heading: "If you can afford only one", paragraphs: ["Pick the one that matches how your customers buy, and give it a fair test. A small budget split across two platforms often teaches you nothing about either."] },
    ],
    next: { label: "See our paid advertising service", to: "/advertising" },
  },
  "more-whatsapp-enquiries": {
    intro: "Getting more WhatsApp messages is half the job. The other half is getting messages you can turn into sales. Both depend on what the customer knows before they tap the button.",
    sections: [
      { heading: "Answer the first questions in advance", paragraphs: ["If every chat starts with \"How much?\" and \"Where are you?\", put those answers in the post, advert or page. Fewer people will ask only for the price, and those who write will be closer to buying."] },
      { heading: "Make the button do some work", paragraphs: ["A WhatsApp link can open with a message already typed. Compare these two starts to a chat:"], list: ["\"Hi\"", "\"Hi, I'm interested in the HP EliteBook 840 at KSh 38,000. Is it available?\""] },
      { heading: "Use a different message for each source", paragraphs: ["Give your website, your Facebook page and each advert its own pre-typed message. You will see where every enquiry came from without asking."] },
      { heading: "Reply with a next step", paragraphs: ["A reply that ends with the price ends the chat. Add the location and a question."], list: ["Confirm the item and price.", "Say where it is and how delivery works.", "Ask one question: \"Would you like to collect it today, or have it delivered?\""] },
      { heading: "Follow up once, politely", paragraphs: ["Many people get busy and forget. One message the next day is reasonable: \"Hello, are you still interested in the laptop? I can hold it until 5pm.\" If they say no, or don't answer, leave them alone."] },
      { heading: "Set up WhatsApp Business", list: ["Add your hours, address and catalogue.", "Set an away message for evenings and Sundays.", "Save quick replies for common questions.", "Label chats: new, waiting for payment, paid, follow up."] },
    ],
    next: { label: "Request a free audit of your enquiry path", to: "/digital-audit" },
  },
  "local-seo-kenyan-businesses": {
    intro: "Local SEO helps you appear when someone nearby searches for what you sell, on Google Search or Google Maps. For a shop, clinic or service business, it is one of the few kinds of marketing you can begin for free.",
    sections: [
      { heading: "Start with your Google Business Profile", paragraphs: ["Creating a profile costs nothing. Claim it, verify it and complete every field. Pay most attention to the details a customer acts on."], list: ["The most accurate main category for your business.", "A phone number that is answered.", "Correct hours, including public holidays.", "Recent photos of your entrance, shop and products.", "Building, floor and door number, if you are upstairs."] },
      { heading: "Keep your details the same everywhere", paragraphs: ["Your name, address and phone number should match on Google, your website, Facebook and directories. Different numbers in different places confuse customers, and make it harder to tell which details are right."] },
      { heading: "Ask for honest reviews", paragraphs: ["Ask soon after a good sale and send the review link on WhatsApp. Reply to every review, good or bad. Never buy reviews or offer a reward for them: it breaks Google's rules and customers can often tell."] },
      { heading: "Give each main service its own page", paragraphs: ["A page about \"laptop repair in Nairobi CBD\" answers that search better than one page listing twelve services. Write it for the customer: what you do, what it costs, how long it takes and where to come. Avoid copying the same page and changing only the town name."] },
      { heading: "What to expect", paragraphs: ["Google says local results are based mainly on relevance, distance and prominence. You cannot move closer to every searcher, but you can improve the other two. Nobody can honestly guarantee first place, and results usually take months rather than days."] },
    ],
    next: { label: "See our SEO service", to: "/seo" },
  },
  "how-trademall-advertising-works": {
    intro: "TradeMall is an advertising network owned by Mackdish. It places your banner on participating digital spaces and sends people who click to your website, landing page or WhatsApp.",
    sections: [
      { heading: "The three parts of a campaign", list: ["The advertiser brings the offer and the banner.", "TradeMall shows the banner in available spaces across the network.", "The customer clicks through to the page or chat you chose."] },
      { heading: "What you can choose", paragraphs: ["Campaigns can be set by country, county, city, device, browser or operating system, category and schedule. The options available depend on the campaign and the spaces open at the time, so we confirm them during setup."] },
      { heading: "Banner sizes", list: ["728×90 for wide desktop spaces.", "300×250 for content areas on desktop and mobile.", "320×50 for mobile screens.", "Responsive placements that adjust to the space."] },
      { heading: "Where it fits", paragraphs: ["Google search adverts reach people who are searching. Social adverts reach people through their feeds. TradeMall adds another place to be seen. It suits a clear offer that people understand at a glance, and works best alongside channels you already use."] },
      { heading: "Prepare before you advertise", list: ["One offer, in as few words as possible.", "A banner that can be read on a small phone.", "A page or WhatsApp message that continues the same offer.", "A person ready to answer enquiries.", "A way to record which enquiries came from TradeMall."] },
    ],
    next: { label: "Explore TradeMall Ads", to: "/trademall-ads" },
  },
};
