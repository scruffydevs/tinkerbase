// All the questions, in one place. `home` marks the few shown on the home page; the rest live on /faq.
export type Faq = { category: Category; q: string; a: string; home?: boolean; link?: { href: string; label: string } };

export const CATEGORIES = ["Getting started", "Kits and parts", "Pricing", "The AI mentor and privacy", "Schools"] as const;
export type Category = (typeof CATEGORIES)[number];

export const FAQS: Faq[] = [
  {
    category: "Getting started", home: true,
    q: "Who is TinkerBase for?",
    a: "Kids about 10 to 14 who like to experiment, build, take things apart or ask how things work. Parents sign up and manage the subscription; kids do the building.",
  },
  {
    category: "Getting started", home: true,
    q: "Is it only robotics?",
    a: "No. TinkerBase covers STEM broadly: science experiments, electronics, robotics and engineering builds like hydraulics and gears. Parts carry across kinds of kits, so a motor or battery from one project gets reused in another.",
  },
  {
    category: "Getting started",
    q: "When does it launch?",
    a: "We're building it now and starting in India. People on the waitlist hear first and get early access.",
    link: { href: "/waitlist", label: "Join the waitlist" },
  },
  {
    category: "Getting started",
    q: "Do I need to know electronics to help my child?",
    a: "No. The mentor answers the questions and explains why, so you can enjoy watching your child figure things out.",
  },
  {
    category: "Kits and parts", home: true,
    q: "What does “inventory-aware” mean?",
    a: "TinkerBase keeps track of every part in your child's lab. Each box is what that month's projects need, minus what the lab already has, so nothing is sent or paid for twice. Every part we send is recorded automatically, so nobody has to tick or type anything, and if you already own parts from elsewhere you'll be able to tell us once.",
  },
  {
    category: "Kits and parts",
    q: "What goes in each box?",
    a: "Only what that month's projects need and your child's lab doesn't already have. The first box is the biggest because the lab starts empty, and later boxes get smaller as the lab grows.",
  },
  {
    category: "Kits and parts",
    q: "What if a part breaks or goes missing?",
    a: "Mark it as missing, and if an upcoming project needs it, a replacement is added to the next box.",
  },
  {
    category: "Kits and parts",
    q: "Is it safe for kids?",
    a: "Projects are low-voltage and run on USB and AA batteries. There is no mains electricity and no soldering, and the mentor reminds children to switch power off before rewiring.",
  },
  {
    category: "Pricing",
    q: "How does the pricing work?",
    a: "A flat monthly plan covers the mentor, the projects and progress updates. Each box adds only the parts your child doesn't already own. Final prices will be shared with the waitlist before anything is charged.",
    link: { href: "/#pricing", label: "See the pricing idea" },
  },
  {
    category: "Pricing",
    q: "Do I pay anything to join the waitlist?",
    a: "No. We only ask for an email address so we can write to you. There is no card and no commitment.",
  },
  {
    category: "The AI mentor and privacy",
    q: "What does the AI mentor do?",
    a: "It explains why a circuit works, shows the circuit, the steps and the code, and helps your child debug when something doesn't work. It knows which parts your child has and which project they're on.",
  },
  {
    category: "The AI mentor and privacy",
    q: "Will the mentor remember my child?",
    a: "That's the plan. It learns how your child likes to learn, what they love and where they get stuck. Nothing a child says is used until a parent confirms it, and a parent can change or forget anything.",
  },
  {
    category: "The AI mentor and privacy",
    q: "What do you do with my information?",
    a: "We use your email only to write to you about TinkerBase, and we never sell it. We collect details about parents, not children, at this stage. When the mentor is live, a child's name, school and city are kept private and never sent to an AI model.",
  },
  {
    category: "Schools",
    q: "Can schools and clubs use TinkerBase?",
    a: "Yes. We run workshops, term programmes and lab partnerships, with projects mapped to your syllabus.",
    link: { href: "/institutions", label: "For schools and institutions" },
  },
];
