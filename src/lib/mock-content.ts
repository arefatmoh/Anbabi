import type {
  AboutCopy,
  AboutTrustMarker,
  AboutValue,
  CommunityPlatform,
  CommunityPrinciple,
  CommunityRhythmStep,
  ContactInquiry,
  ContactPrinciple,
  HomeImpactStat,
  HomeProgram,
  MockBook,
  MockVoice,
  PolicyPageContent,
  ReadingCycle,
  LearnGuide,
  ShopItem,
  ShopPromo,
  ShopOrderStep,
  ReadingCircle,
  Testimonial,
} from "@/lib/content-types";
import { readingCircleBooks } from "@/lib/reading-circle-books";
import { upcomingBooks } from "@/lib/upcoming-books";

/** Confirmed by the project owner for public display (Nov 2026). Update here as the circle grows. */
export const homeImpactStats: readonly HomeImpactStat[] = [
  { value: 300, suffix: "+", label: "members" },
  { value: 13, suffix: "+", label: "training & workshops" },
  { value: 7, suffix: "+", label: "books read" },
  { value: 200, suffix: "+", label: "daily blog readers" },
];

// Sample program details (deadlines, lengths, schedules): replace with confirmed details before launch.
export const homePrograms: readonly HomeProgram[] = [
  {
    category: "Skills",
    title: "Write Your World",
    description:
      "A practical writing workshop for young people who want to put their ideas on paper, build confidence, and share their perspective.",
    action: "Apply Now",
    status: "open",
    href: "/contact",
    deadline: "2026-12-15",
    details: ["6 weekly sessions", "Saturday mornings", "Ages 15–25"],
    about:
      "Six Saturday sessions where you write every week, get kind and honest feedback, and finish with a piece ready to publish on the Anbabi blog.",
    training: [
      {
        label: "Week 1",
        title: "Finding your voice",
        description:
          "Free-writing, reading strong openings, and choosing what you want to say.",
      },
      {
        label: "Week 2",
        title: "Shaping an idea",
        description:
          "Turning a thought into a clear point with a beginning, middle and end.",
      },
      {
        label: "Weeks 3–4",
        title: "Drafting and feedback",
        description:
          "Writing a full draft and giving and receiving feedback in small groups.",
      },
      {
        label: "Week 5",
        title: "Editing with care",
        description: "Cutting, sharpening and checking facts, line by line.",
      },
      {
        label: "Week 6",
        title: "Sharing your work",
        description: "Reading your piece aloud and preparing it for the blog.",
      },
    ],
    outcomes: [
      "A finished, edited piece",
      "A chance to be published on the blog",
      "Feedback habits you can keep using",
      "Certificate of completion",
    ],
    audience:
      "Young people aged 15 to 25 who want to write more clearly and confidently. No experience needed.",
  },
  {
    category: "Leadership",
    title: "Young Leaders Circle",
    description:
      "A peer-led program for young people interested in community leadership, local initiatives, and mentoring others in the circle.",
    action: "Apply Now",
    status: "open",
    href: "/contact",
    deadline: "2026-12-22",
    details: ["3 months", "Monthly meetups", "Mentor support"],
    about:
      "Three months of monthly meetups and small-group mentoring for readers who want to lead: run a reading circle, start a local initiative, and support others along the way.",
    training: [
      {
        label: "Month 1",
        title: "Leading a conversation",
        description:
          "How to host a reading circle, ask open questions, and make room for every voice.",
      },
      {
        label: "Month 2",
        title: "From idea to initiative",
        description:
          "Planning a small community project inspired by a book, with a mentor's help.",
      },
      {
        label: "Month 3",
        title: "Mentoring others",
        description:
          "Supporting newer readers, giving feedback, and sharing what you learned.",
      },
    ],
    outcomes: [
      "Lead your own reading circle",
      "A community project plan",
      "A mentor in your corner",
      "Recognition from the Anbabi team",
    ],
    audience:
      "Active readers who have joined at least one reading cycle and want to take on more.",
  },
  {
    category: "Reading",
    title: "The Art of Reading",
    description:
      "A guided reading experience that helps readers build habits, ask better questions, and explore ideas together.",
    action: "Closed",
    status: "closed",
    href: "/books",
    deadline: "2026-11-01",
    details: ["4 weeks", "Evening sessions", "All readers"],
  },
];
export const mockBooks: readonly MockBook[] = [
  ...readingCircleBooks,
  {
    isMock: true,
    slug: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    coverLabel: "Read & Revive Pick",
    coverTone: "charcoal",
    coverImage: {
      src: "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
      alt: "Deep Work by Cal Newport book cover",
      sourceLabel: "Open Library cover",
    },
    description:
      "A practical exploration of focused work, attention, and meaningful results in a distracted world.",
    longDescription:
      "Deep Work examines the value of sustained, distraction-free concentration and the routines that make it possible. It gives readers a useful language for noticing shallow habits, protecting attention, and making room for demanding work that matters.",
    themes: ["Focus", "Attention", "Digital discipline"],
    category: "Productivity",
    status: "recommended",
    statusLabel: "Recommended",
    language: "English",
    readingTime: "Read at your own rhythm",
    whyFeatured:
      "The book gives the circle a practical question to test together: what becomes possible when we protect our attention? Its ideas move naturally from private reading into shared experiments and reflection.",
    readerFit: [
      "Readers rebuilding a steady reading habit",
      "Students and young professionals protecting their attention",
      "Anyone ready to examine distraction without chasing perfection",
    ],
    discussionPrompts: [
      "Where does your best attention currently go?",
      "Which shallow habit deserves a thoughtful redesign?",
      "What kind of environment helps you stay with a difficult idea?",
    ],
  },
  {
    isMock: true,
    slug: "atomic-habits",
    title: "Atomic Habits",
    author: "James Clear",
    coverLabel: "Practice & Growth",
    coverTone: "paper",
    coverImage: {
      src: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
      alt: "Atomic Habits by James Clear book cover",
      sourceLabel: "Open Library cover",
    },
    description:
      "A clear framework for understanding how small repeated choices shape habits and identity.",
    longDescription:
      "Atomic Habits offers a practical way to examine cues, routines, environments, and identity. Its strength is not a promise of instant transformation, but a set of concrete questions about how small systems make helpful behavior easier to repeat.",
    themes: ["Habits", "Identity", "Consistency"],
    category: "Personal Growth",
    status: "recommended",
    statusLabel: "Recommended",
    language: "English",
    readingTime: "Read at your own rhythm",
    whyFeatured:
      "This is a useful companion for readers who want to turn an insight into a repeatable practice. It works especially well with reflection because its ideas can be tested in ordinary routines.",
    readerFit: [
      "Readers beginning a new habit",
      "People who prefer practical frameworks",
      "Anyone curious about identity-based change",
    ],
    discussionPrompts: [
      "Which habit already has a strong cue in your day?",
      "What would make one useful action easier to repeat?",
      "Which identity are your current routines reinforcing?",
    ],
  },
  ...upcomingBooks,
];
// Book, genre and end date (11 Dec 2026) confirmed by the project owner (Nov 2026).
// The weekly plan and reading targets below are sample structure: replace with
// the real schedule when it is set.
export const mockCurrentCycle: ReadingCycle = {
  isMock: true,
  slug: "state-and-government-reading-circle",
  status: "active",
  statusLabel: "Current cycle",
  title: "State and Government Reading Circle",
  genre: "Politics",
  shortDescription:
    "Read Muhammad Asad’s The Principles of State and Government in Islam together and talk through what makes power fair, how people take part in decisions, and what leaders owe the people they serve.",
  book: mockBooks[0],

  dateLabel: "Ends 11 Dec 2026",
  durationLabel: "One section a week",
  targetLabel: "Finish the book by 11 Dec",
  whySelected:
    "After Animal Farm’s story about power going wrong, this book asks the next question: what would a just, accountable government actually look like?",
  readerFit: [
    "Readers curious about politics and governance",
    "Anyone interested in faith and public life",
    "Curious people ready to discuss ideas with others",
  ],
  schedule: [
    {
      id: "state-government-week-1",
      label: "Week 1",
      title: "Why ask about the state at all?",
      readingTarget: "Opening chapters",
      prompt:
        "Why does Asad think a community needs to think carefully about how it is governed?",
      state: "completed",
    },
    {
      id: "state-government-week-2",
      label: "Week 2",
      title: "Law and the limits of power",
      readingTarget: "Next section",
      prompt:
        "What should be fixed by principle, and what should each community decide for itself?",
      state: "completed",
    },
    {
      id: "state-government-week-3",
      label: "Week 3",
      title: "Consultation: deciding together",
      readingTarget: "Middle chapters",
      prompt:
        "What would real consultation (shura) look like in a school, a community, or a country today?",
      state: "current",
    },
    {
      id: "state-government-week-4",
      label: "Week 4",
      title: "Leaders who answer to people",
      readingTarget: "Final chapters",
      prompt: "How can people keep those who govern accountable?",
      state: "upcoming",
    },
    {
      id: "state-government-closing",
      label: "Closing · 11 Dec",
      title: "Closing session and reflections",
      readingTarget: "Bring one question and one reflection",
      prompt:
        "Which idea from the book would you most want to see practised where you live?",
      state: "closing",
    },
  ],
  prompts: [
    "What makes a government legitimate in Asad’s view?",
    "How should consultation (shura) work in practice today?",
    "What does it mean for leaders to be accountable to the people they serve?",
  ],
};

// Sample blog posts (topics from the owner's design reference). The body text is placeholder
// writing and must be replaced with the real posts before launch.
// Photos: drop each file into public/assets/blog/ and add `photo: { src, alt }` to its post.
export const mockVoices: readonly MockVoice[] = [
  {
    isMock: true,
    slug: "reading-one-book-changed-how-i-see-climate-anxiety",
    photo: {
      src: "/assets/blog/climate-anxiety.webp",
      alt: "A young man reading thoughtfully by a window overlooking a dry hillside",
      caption: "A reader pauses by a window overlooking a dry hillside.",
      credit: "AI-generated illustration",
    },
    title: "How Reading One Book Changed the Way I See Climate Anxiety",
    subtitle:
      "A story about people who chose to act helped me move from worry to something I could actually do.",
    excerpt:
      "I used to feel paralyzed by news about the planet. Then I picked up a book that didn't just explain the problem — it handed me a story about people who chose to act anyway.",
    author: "Zainab Moussa",
    authorNote:
      "Zainab writes about reading with purpose, and about the small actions books can lead us to.",
    category: "Purpose",
    tags: ["Purpose", "Climate", "Reflection"],
    publishedLabel: "Apr 18, 2025",
    readingTime: "6 min read",
    featured: true,
    cover: "reader",
    sections: [
      {
        paragraphs: [
          "There is a particular kind of dread that comes from being young and reading the news. I would see a photo of a glacier retreating or read about a deadly heat wave, then close the app and go about my day. The story disappeared from my screen. It stayed in my head.",
          "I tried to do the things I could name: eat less meat, skip a flight, walk where I could. But every new headline felt like water rising, and I was standing still.",
        ],
        pullQuote:
          "Every new headline felt like water rising, and I was standing still.",
      },
      {
        heading: "The novel that made me stop scrolling",
        paragraphs: [
          "Someone in my reading circle suggested The Ministry for the Future by Kim Stanley Robinson. I had almost skipped it. It was long, and I was tired. But I opened it before our first session and found myself in a fictional heat wave in India, reading about people trying to make it through the night.",
          "Then the novel widened its lens. It followed an institution created to represent future generations and moved between people trying to change how governments, banks, and communities respond. I kept coming back to one question: who gets a say in decisions whose consequences may outlive us?",
        ],
        pullQuote: "It was not an escape. It was a mirror.",
      },
      {
        heading: "What changed for me",
        paragraphs: [
          "I doubt the book would have stayed with me in the same way if I had read it alone. One person brought up the chapters about money. Someone else kept going back to what the opening said about who can afford to escape the heat. Each came away with a different question, and each gave the rest of us a reason to look again.",
          "I started keeping one question beside my notes: what could I find out this week? Sometimes the answer was as simple as asking who was already working on something in my neighbourhood. The news still felt heavy, but I had a way to keep thinking after I closed the screen.",
        ],
      },
    ],
  },
  {
    isMock: true,
    slug: "3-things-book-clubs-taught-me-about-listening",
    title: "3 Things Book Clubs Taught Me About Listening",
    subtitle:
      "Sitting with people who read the same pages differently taught me to listen before I answer.",
    excerpt:
      "Sitting in a circle with strangers who've read the same words is a quiet kind of magic. Here's what I learned.",
    author: "Zainab Moussa",
    authorNote:
      "Zainab writes about reading with purpose, and about the small actions books can lead us to.",
    category: "Growth",
    tags: ["Listening", "Community", "Growth"],
    publishedLabel: "Apr 10, 2025",
    readingTime: "7 min read",
    featured: false,
    cover: "voices",
    sections: [
      {
        paragraphs: [
          "I joined my first reading circle expecting to talk about a book. I did not expect to learn so much about listening.",
        ],
      },
      {
        heading: "1. The same page can mean different things",
        paragraphs: [
          "Someone would quote a line I had skimmed past, and suddenly it meant something new. Listening to how others read showed me what I had missed.",
        ],
      },
      {
        heading: "2. Silence is part of the conversation",
        paragraphs: [
          "The best moments often came after a pause. When nobody rushed to fill the quiet, people said the things they had really been thinking.",
        ],
        pullQuote: "A good circle gives every thought enough room to arrive.",
      },
      {
        heading: "3. Listening is not waiting to talk",
        paragraphs: [
          "I used to prepare my answer while others spoke. Now I try to ask one question about what they said before sharing my own view. The discussions got deeper, and so did the friendships.",
        ],
      },
    ],
  },
  {
    isMock: true,
    slug: "we-read-about-hunger-then-we-started-a-drive",
    title: "We Read About Hunger. Then We Started a Drive.",
    subtitle:
      "How one reading group moved from discussing a book to doing something about it.",
    excerpt:
      "What happens when a book group decides to stop just talking and start doing? Our story from page to action.",
    author: "Zainab Moussa",
    authorNote:
      "Zainab writes about reading with purpose, and about the small actions books can lead us to.",
    category: "Social Impact",
    tags: ["Social Impact", "Community", "Action"],
    publishedLabel: "Mar 10, 2025",
    readingTime: "9 min read",
    featured: false,
    cover: "notebook",
    sections: [
      {
        paragraphs: [
          'Our circle spent a month reading about hunger. Each week the discussion got more personal, until someone asked the question we had all been avoiding: "So what are we going to do?"',
        ],
      },
      {
        heading: "From discussion to a plan",
        paragraphs: [
          "We started small. Each member brought one thing to the next meeting, and we agreed on where it would go.",
          "Planning together used the same skills the circle had built: listening, sharing tasks, and following through.",
        ],
        pullQuote:
          "The book gave us the question. The circle gave us the courage to answer it.",
      },
      {
        heading: "What we learned",
        paragraphs: [
          "The drive was modest, but it changed how we read. Now, when a book raises a hard question, we ask what part of it we can carry into the week.",
        ],
      },
    ],
  },
];

/**
 * SAMPLE reading circles for designing the Current Cycle page. Like the sample
 * testimonials, they only show in development; the live site lists real circles
 * (`isMock: false`) only. Leaders, descriptions, rules and numbers are placeholders.
 */
export const readingCircles: readonly ReadingCircle[] = [
  {
    isMock: true,
    id: "sample-politics",
    name: "Politics and society circle",
    genre: "Politics",
    ledBy: "team",
    leader: "Anbabi team",
    bookTitle: "Why Nations Fail",
    bookSubtitle: "The Origins of Power, Prosperity, and Poverty",
    bookAuthor: "Daron Acemoglu & James A. Robinson",
    status: "running",
    totalWeeks: 6,
    currentWeek: 2,
    members: 16,
    rhythmLabel: "Saturdays · online",
    tagline: "Why do some countries grow rich while others stay poor?",
    about:
      "Two economists argue that nations rise or fall because of their institutions, not their geography or culture. The circle tests the argument against our own history and this week's news.",
    rules: [
      "Read the week's chapters before the meetup.",
      "Challenge ideas, never people.",
      "Bring an example from history or the news.",
    ],
    expectations: [
      "Check in once a week in My reading.",
      "Share one reflection or question each week.",
      "Join the closing debate if you can.",
    ],
    coverTone: "paper",
    coverImage: {
      src: "/assets/books/why-nations-fail.jpg",
      alt: "Why Nations Fail by Daron Acemoglu and James A. Robinson book cover",
    },
  },
  {
    isMock: true,
    id: "sample-fiction",
    name: "Fiction circle",
    genre: "Fiction",
    ledBy: "team",
    leader: "Anbabi team",
    bookTitle: "Things Fall Apart",
    bookAuthor: "Chinua Achebe",
    status: "running",
    totalWeeks: 5,
    currentWeek: 2,
    members: 14,
    rhythmLabel: "Saturdays · online",
    tagline: "Stories that make us look at home differently.",
    about:
      "Okonkwo's story follows a proud man and a community facing sudden change. The circle reads it slowly, asking what tradition, pride and change mean in our own lives.",
    rules: [
      "Read the week's chapters before the meetup.",
      "Respect every view; disagree with ideas, not people.",
      "No spoilers beyond the current week.",
    ],
    expectations: [
      "Check in once a week in My reading.",
      "Share at least one reflection or question each week.",
      "Join the closing session if you can.",
    ],
    coverTone: "orange",
  },
  {
    isMock: true,
    id: "sample-self-growth",
    name: "Self-growth circle",
    genre: "Self-growth",
    ledBy: "reader",
    leader: "Circle leader",
    bookTitle: "Atomic Habits",
    bookAuthor: "James Clear",
    status: "running",
    totalWeeks: 5,
    currentWeek: 3,
    members: 9,
    rhythmLabel: "Wednesdays · online",
    tagline: "Small habits, read together, practised together.",
    about:
      "A practical book about how tiny changes add up. Each week the circle picks one idea, tries it for seven days, and reports back honestly.",
    rules: [
      "Try one idea from the week's reading.",
      "Be honest about what worked and what did not.",
      "Keep the chat focused on the book and the practice.",
    ],
    expectations: [
      "Weekly check-in with a one-line update.",
      "Encourage at least one other member each week.",
    ],
    coverTone: "charcoal",
  },
  {
    isMock: true,
    id: "sample-amharic",
    name: "Amharic literature circle",
    genre: "Amharic",
    ledBy: "team",
    leader: "Anbabi team",
    bookTitle: "Fikir Eske Mekabir",
    bookAuthor: "Haddis Alemayehu",
    status: "running",
    totalWeeks: 6,
    currentWeek: 1,
    members: 18,
    rhythmLabel: "Sundays · in person",
    tagline: "Reading our classics in our own language.",
    about:
      "A beloved Amharic classic about love, class and society. The circle reads it in Amharic and discusses in Amharic or English, whichever feels natural.",
    rules: [
      "Bring your own copy of the book.",
      "Discussions can be in Amharic or English.",
      "Listen fully before you respond.",
    ],
    expectations: [
      "Attend at least four of the six meetups.",
      "Check in weekly in My reading.",
    ],
    coverTone: "paper",
  },
  {
    isMock: true,
    id: "sample-history",
    name: "History circle",
    genre: "History",
    ledBy: "reader",
    leader: "Circle leader",
    bookTitle: "Sapiens",
    bookAuthor: "Yuval Noah Harari",
    status: "starting",
    totalWeeks: 6,
    members: 6,
    spotsLeft: 9,
    startLabel: "Starts 15 Dec",
    rhythmLabel: "Fridays · online",
    tagline: "Big questions about where we come from.",
    about:
      "A sweeping story of humankind. The circle reads it critically: what does it explain well, and where would we push back?",
    rules: [
      "Read critically and question the book's claims.",
      "Back up strong opinions with the text.",
      "Keep discussions kind.",
    ],
    expectations: [
      "Check in every week.",
      "Bring one question to each meetup.",
    ],
    coverTone: "charcoal",
  },
  {
    isMock: true,
    id: "sample-science",
    name: "Science circle",
    genre: "Science",
    ledBy: "team",
    leader: "Anbabi team",
    bookTitle: "A Short History of Nearly Everything",
    bookAuthor: "Bill Bryson",
    status: "starting",
    totalWeeks: 8,
    members: 4,
    spotsLeft: 11,
    startLabel: "Starts 5 Jan",
    rhythmLabel: "Tuesdays · online",
    tagline: "Curiosity first. No science degree needed.",
    about:
      "A funny, curious tour of how we know what we know about the universe. Perfect for readers who loved science once and want to fall for it again.",
    rules: [
      "Every question is welcome, however simple.",
      "Share sources when you add a fact.",
      "Stay on the week's chapters.",
    ],
    expectations: [
      "Weekly check-in in My reading.",
      "Share one surprising fact each week.",
    ],
    coverTone: "orange",
  },
];

/**
 * SAMPLE testimonials (placeholder people and quotes) for designing the home page section.
 * The section only shows them in development; on the live site it stays hidden until real,
 * permissioned quotes are added here with `isMock: false`.
 */
export const testimonials: readonly Testimonial[] = [
  {
    isMock: true,
    id: "sample-1",
    quote:
      "I used to start books and never finish them. Reading with the circle gave me a rhythm, and people waiting to hear what I thought.",
    name: "Sample Reader",
    role: "Circle member",
  },
  {
    isMock: true,
    id: "sample-2",
    quote:
      "The weekly discussions changed how I read. I now underline questions, not just quotes.",
    name: "Sample Reader",
    role: "Circle member",
  },
  {
    isMock: true,
    id: "sample-3",
    quote:
      "I came for one book and stayed for the people. Every cycle brings someone new to learn from.",
    name: "Sample Reader",
    role: "Circle member",
  },
  {
    isMock: true,
    id: "sample-4",
    quote:
      "Writing a reflection for the blog was the first time I shared my thoughts publicly. The feedback was kind and honest.",
    name: "Sample Reader",
    role: "Blog writer",
  },
  {
    isMock: true,
    id: "sample-5",
    quote:
      "The closing sessions are my favourite. Hearing how one book changed ten different people is something else.",
    name: "Sample Reader",
    role: "Circle member",
  },
  {
    isMock: true,
    id: "sample-6",
    quote:
      "A calm, welcoming space. Nobody makes you feel behind if you missed a chapter.",
    name: "Sample Reader",
    role: "First-time reader",
  },
  {
    isMock: true,
    id: "sample-7",
    quote:
      "The workshops helped me plan my reading time around university. Small habits, big difference.",
    name: "Sample Reader",
    role: "Workshop participant",
  },
  {
    isMock: true,
    id: "sample-8",
    quote:
      "I found books I would never have picked up on my own, and friends to talk about them with.",
    name: "Sample Reader",
    role: "Circle member",
  },
];

export const readingJourney = [
  {
    title: "Read",
    description: "Follow a realistic rhythm and mark what catches.",
  },
  {
    title: "Reflect",
    description: "Turn a reaction into a thought you can examine.",
  },
  {
    title: "Discuss",
    description: "Bring questions to the circle and listen closely.",
  },
  {
    title: "Write",
    description: "Shape what changed into your own clear words.",
  },
  {
    title: "Publish",
    description: "Selected, permissioned voices find an audience.",
  },
  {
    title: "Inspire",
    description: "A reflection becomes the next reader’s beginning.",
  },
] as const;

export const communityPlatforms: readonly CommunityPlatform[] = [
  {
    isMock: true,
    id: "telegram",
    name: "Telegram",
    role: "The active reading circle",
    description:
      "This is where the reading plan becomes a shared practice through prompts, focused discussion, reminders, and cycle updates.",
    highlights: [
      "Reading targets and reflection prompts",
      "Focused discussion around the current book",
      "Cycle reminders and shared check-ins",
      "Closing-session details and follow-up",
    ],
    actionLabel: "Open Telegram",
    actionHref: "https://t.me/ReadRevive",
    external: true,
    featured: true,
    icon: "discussion",
  },
  {
    isMock: true,
    id: "website",
    name: "The website",
    role: "The official home and archive",
    description:
      "Use the website to understand the movement, follow the reading plan, explore books, and read Voices from the Circle.",
    highlights: [
      "Current cycle and reading schedule",
      "Books connected to the circle",
      "Published reflections and articles",
      "Community expectations and contact paths",
    ],
    actionLabel: "Explore Current Cycle",
    actionHref: "/current-cycle",
    icon: "book",
  },
  {
    isMock: true,
    id: "facebook",
    name: "Facebook",
    role: "The public-sharing role",
    description:
      "This space is designed for announcements, published Voices, reading recaps, and highlights that can travel beyond the active circle.",
    highlights: [
      "Public reading-cycle announcements",
      "Published Voices and article highlights",
      "Recaps from reading moments",
      "Invitations into the next conversation",
    ],
    icon: "share",
  },
];

export const communityRhythm: readonly CommunityRhythmStep[] = [
  {
    id: "target",
    label: "Start",
    title: "Receive the target",
    description:
      "See the week’s reading focus and choose a realistic time to begin.",
  },
  {
    id: "prompt",
    label: "Notice",
    title: "Sit with a prompt",
    description:
      "Carry one question while reading instead of racing only for completion.",
  },
  {
    id: "discussion",
    label: "Connect",
    title: "Join the discussion",
    description:
      "Share what challenged you and listen for what another reader noticed.",
  },
  {
    id: "check-in",
    label: "Continue",
    title: "Check in honestly",
    description:
      "Name where you are, what helped, and what would make the next step lighter.",
  },
  {
    id: "recap",
    label: "Gather",
    title: "Return to the thread",
    description:
      "Use the recap to collect key questions, insights, and unfinished thoughts.",
  },
  {
    id: "recognition",
    label: "Recognize",
    title: "Notice meaningful effort",
    description:
      "Value consistency, thoughtful questions, generous listening, and clear reflection.",
  },
];

export const communityPrinciples: readonly CommunityPrinciple[] = [
  {
    title: "Curiosity before certainty",
    description:
      "Ask questions, make room for interpretation, and disagree with care rather than performance.",
  },
  {
    title: "People before points",
    description:
      "Recognition should encourage reading and contribution without turning the circle into a competition.",
  },
  {
    title: "Consent before publishing",
    description:
      "A reflection or name moves beyond the discussion only with clear permission from its writer.",
  },
  {
    title: "Progress without shame",
    description:
      "A missed target is information, not a verdict. The circle helps readers return with honesty.",
  },
];

export const communityRecognition = [
  "A question that helped the discussion go deeper",
  "A consistent reading practice carried with honesty",
  "A generous response that made another reader feel heard",
  "A reflection shaped carefully enough to become a Voice",
] as const;

export const aboutValues: readonly AboutValue[] = [
  {
    title: "Knowledge with humility",
    description:
      "Books invite learning, but the circle also makes room for uncertainty, questions, and the wisdom of listening.",
  },
  {
    title: "Discipline with compassion",
    description:
      "A steady reading rhythm matters, and so does helping people return without shame when life interrupts it.",
  },
  {
    title: "Sincerity in reflection",
    description:
      "The goal is not to perform intelligence. It is to notice honestly what a book challenges, clarifies, or changes.",
  },
  {
    title: "Service through sharing",
    description:
      "A useful question, generous response, or carefully shaped Voice can help another reader begin.",
  },
];

export const aboutTrustMarkers: readonly AboutTrustMarker[] = [
  {
    title: "A visible reading plan",
    description:
      "The current cycle shows the book, rhythm, prompts, and next action clearly.",
    href: "/current-cycle",
    actionLabel: "View the cycle",
  },
  {
    title: "Voices connected to books",
    description:
      "Published reflections remain connected to the reading that started them.",
    href: "/voices",
    actionLabel: "Read the Voices",
  },
  {
    title: "Clear community expectations",
    description:
      "Respect, consent, privacy, and thoughtful disagreement are stated openly.",
    href: "/community-guidelines",
    actionLabel: "Read the guidelines",
  },
];

export const aboutCopy: AboutCopy = {
  isMock: true,
  definition:
    "Read & Revive / አንባቢ is a youth-led reading movement for young people in Ethiopia who want books to become a steadier, more social, and more purposeful part of life.",
  problem: [
    "Wanting to read is often not the hardest part. The harder part is protecting attention, choosing a realistic rhythm, and having somewhere meaningful to take the ideas afterward.",
    "When reading stays isolated, a difficult week can quietly end the habit. When reflection stays private, useful questions may never meet another mind. Read & Revive connects those missing pieces through a clear cycle and a thoughtful circle.",
  ],
  mission:
    "Make purposeful reading easier to start, steadier to continue, and richer through reflection, conversation, and expression.",
  vision:
    "A reading culture where young people do more than finish books: they examine ideas, listen generously, write clearly, and help thoughtful voices travel.",
};

export const contactInquiries: readonly ContactInquiry[] = [
  {
    isMock: true,
    id: "general",
    title: "General question",
    label: "Ask clearly",
    description:
      "For questions about Read & Revive, the reading model, or where to begin.",
    details: [
      "Write the question in one or two focused paragraphs.",
      "Mention the page, book, or reading-cycle detail you are asking about.",
      "Use a respectful tone so the conversation can stay thoughtful.",
    ],
    actionLabel: "Open Telegram",
    actionHref: "https://t.me/ReadRevive",
    external: true,
    icon: "envelope",
  },
  {
    isMock: true,
    id: "partnership",
    title: "Partnership",
    label: "Share context",
    description:
      "For schools, groups, bookstores, clubs, or collaborators who want to explore a reading-related partnership.",
    details: [
      "Introduce the organization or group in plain language.",
      "Explain the reading problem or audience you want to serve.",
      "Name the kind of collaboration you have in mind.",
    ],
    actionLabel: "Start via Telegram",
    actionHref: "https://t.me/ReadRevive",
    external: true,
    icon: "discussion",
  },
  {
    isMock: true,
    id: "volunteer",
    title: "Volunteer interest",
    label: "Offer help",
    description:
      "For readers who want to support discussion, design, writing, translation, moderation, or event preparation.",
    details: [
      "Mention the skill or responsibility you can offer consistently.",
      "Share a realistic availability window.",
      "Point to the page or cycle that made you want to contribute.",
    ],
    actionLabel: "Open Telegram",
    actionHref: "https://t.me/ReadRevive",
    external: true,
    icon: "notebook",
  },
  {
    isMock: true,
    id: "book-suggestion",
    title: "Book suggestion",
    label: "Suggest with why",
    description:
      "For books that could create strong reading, reflection, and discussion inside the reading-cycle archive.",
    details: [
      "Include the title and author.",
      "Explain what kind of reader would benefit from it.",
      "Share two or three discussion questions the book could open.",
    ],
    actionLabel: "Open Telegram",
    actionHref: "https://t.me/ReadRevive",
    external: true,
    icon: "book",
  },
  {
    isMock: true,
    id: "article-interest",
    title: "Article interest",
    label: "Shape a voice",
    description:
      "For readers who want to turn a reflection into a short piece for Voices from the Circle.",
    details: [
      "Start with the book or prompt that created the reflection.",
      "Describe the personal question or insight you want to develop.",
      "Read existing Voices to understand the tone and consent expectations.",
    ],
    actionLabel: "Read Voices",
    actionHref: "/voices",
    icon: "notebook",
  },
  {
    isMock: true,
    id: "program",
    title: "Program inquiry",
    label: "Ask about sessions",
    description:
      "For questions about workshops, closing sessions, reading gatherings, or learning moments connected to the movement.",
    details: [
      "Name the kind of session you are asking about.",
      "Mention whether the interest is for yourself, a group, or a campus/community circle.",
      "Use the current reading cycle as context when the inquiry is book-related.",
    ],
    actionLabel: "View Current Cycle",
    actionHref: "/current-cycle",
    icon: "discussion",
  },
];

export const contactPrinciples: readonly ContactPrinciple[] = [
  {
    title: "Use the right path",
    description:
      "Cycle questions, book suggestions, and active reading discussions belong in Telegram, the confirmed public community space.",
  },
  {
    title: "Keep consent visible",
    description:
      "Names, reflections, screenshots, and article drafts should move into public pages only with clear permission.",
  },
  {
    title: "Make the ask specific",
    description:
      "A focused message is easier to understand: who you are, what you are asking, and what book, page, or cycle it connects to.",
  },
];

export const privacyPolicy: PolicyPageContent = {
  isMock: true,
  slug: "privacy",
  eyebrow: "Privacy",
  title: "Trust starts with clear boundaries around personal information.",
  description:
    "Read & Revive is designed so visitors can understand the movement, explore books, read Voices, and enter the Telegram circle without creating an account on the public site.",
  intro: [
    "This policy explains the practical privacy posture for the public Read & Revive website. The guiding idea is simple: collect only what is needed, explain why it matters, and treat reader contributions with care.",
    "Telegram and other external platforms have their own privacy practices. When you open an external community link, that platform controls the information it collects and displays.",
  ],
  sections: [
    {
      title: "Browsing the public website",
      body: [
        "You can read public pages, browse books, view reading cycles, and read Voices without creating a reader account on this website.",
        "The public site may use basic technical logs needed for security, reliability, and performance. Those logs should not be used to build intrusive reader profiles.",
      ],
    },
    {
      title: "Messages and inquiry details",
      body: [
        "If you choose to contact Read & Revive through a public contact path, share only information you are comfortable having reviewed for that inquiry.",
        "Inquiry details are used to understand the message, respond appropriately, route the request, and protect community safety.",
      ],
      bullets: [
        "Your name or display name, if you choose to share it",
        "The contact path you use, such as Telegram",
        "The message content and any book, cycle, or article context you include",
      ],
    },
    {
      title: "Community spaces",
      body: [
        "Telegram is the confirmed active reading-circle space. Messages, usernames, reactions, and media shared there are handled through Telegram’s platform rules and privacy controls.",
        "Read & Revive community expectations still apply: avoid exposing private details, do not repost another reader’s words without permission, and keep discussion respectful.",
      ],
    },
    {
      title: "Reader writing and consent",
      body: [
        "Voices from the Circle should publish writing with clear writer permission. A reflection shared in discussion is not automatically permission to publish it on the website.",
        "Writers should be able to understand how their name, display name, bio note, book connection, and article text will appear before publication.",
      ],
    },
    {
      title: "Data care and access",
      body: [
        "Access to private inquiry details should be limited to people responsible for community care, editorial review, or operations.",
        "Personal information should not be sold. It should not be used for unrelated promotion or shared with partners without a clear reason and permission where needed.",
      ],
    },
  ],
  closingTitle: "A simple privacy posture",
  closingBody:
    "Read & Revive should feel like a thoughtful circle, not a surveillance system: browse freely, share intentionally, and publish only with consent.",
};

export const communityGuidelinesPolicy: PolicyPageContent = {
  isMock: true,
  slug: "community-guidelines",
  eyebrow: "Community guidelines",
  title: "A reading circle needs warmth, courage, and clear care.",
  description:
    "These guidelines protect the conditions that make reading, reflection, disagreement, and youth voices possible.",
  intro: [
    "Read & Revive welcomes readers who want to learn with humility, ask better questions, and turn books into meaningful conversation. The circle is not a performance stage; it is a place to practice attention and respect.",
    "Good discussion does not mean everyone agrees. It means disagreement is handled with care, privacy is respected, and no reader is pushed to share more than they choose.",
  ],
  sections: [
    {
      title: "Discuss ideas without attacking people",
      body: [
        "Challenge arguments, interpretations, and habits with care. Do not insult, mock, shame, harass, or target a reader because of identity, background, ability, belief, or level of experience.",
      ],
      bullets: [
        "Ask before assuming intent",
        "Make room for readers who are still forming their thoughts",
        "Disagree with the idea, not the dignity of the person",
      ],
    },
    {
      title: "Protect privacy and consent",
      body: [
        "Do not repost another reader’s message, voice note, image, reflection, or name outside the group without permission. A thoughtful circle depends on trust.",
        "If a reflection becomes a Voice, the writer’s permission and preferred public name should be clear before publication.",
      ],
    },
    {
      title: "Keep the circle focused",
      body: [
        "Stay close to the reading cycle, the book, the prompt, or the community question being discussed. Useful tangents are welcome; spam, unrelated promotion, and repeated disruption are not.",
      ],
    },
    {
      title: "Share with honesty",
      body: [
        "It is okay to miss a target, disagree with a book, or admit confusion. It is not okay to pretend another person’s reflection is yours, pressure people for answers, or present unverified claims as fact.",
      ],
    },
    {
      title: "Moderation and safety",
      body: [
        "Moderation should protect the reading environment. Depending on the situation, a moderator may redirect a thread, remove harmful content, ask for a pause, or limit participation in the community space.",
        "Safety concerns, harassment, privacy violations, and repeated disruption should be raised through the available community contact path.",
      ],
    },
    {
      title: "Recognition without competition",
      body: [
        "Recognition should encourage consistency, thoughtful questions, generous listening, and carefully shaped reflections. It should not turn reading into a public ranking of people’s worth.",
      ],
    },
  ],
  closingTitle: "The circle we are building",
  closingBody:
    "Bring curiosity, discipline, sincerity, and care. The goal is not to sound impressive; it is to read deeply enough that the book changes the quality of our questions.",
};

/**
 * SAMPLE shop offer for designing the promo banner. Development only: the
 * discount, price and end date are placeholders until the team sets a real one.
 */
export const shopPromo: ShopPromo = {
  isMock: true,
  itemId: "reflection-journal",
  eyebrow: "Readers' offer · Anbabi shop",
  title: "Keep every reflection in one place.",
  titleHighlight: "reflection",
  description:
    "The Reflection Journal follows the reading cycle week by week, with prompt pages and a closing spread for your final thoughts.",
  priceLabel: "360 ETB",
  originalPriceLabel: "450 ETB",
  discountLabel: "20%",
  endsLabel: "Ends 31 Dec",
  endsAt: "2026-12-31T23:59:59+03:00",
  savingLabel: "Save 90 ETB",
  code: "READER20",
  productNote: "A5 · 120 pages",
  perks: ["Weekly prompt pages", "Pickup at meetups", "Use your reader points"],
};

export const shopItems: readonly ShopItem[] = [
  {
    isMock: true,
    id: "reflection-journal",
    name: "Reflection Journal",
    category: "Stationery",
    priceLabel: "450 ETB",
    description:
      "A lined notebook shaped around the reading cycle, with space for weekly notes, prompts, and the reflection you bring to the closing session.",
    details: [
      "A5, 120 pages",
      "Weekly prompt pages",
      "Cycle-closing reflection spread",
    ],
    icon: "notebook",
  },
  {
    isMock: true,
    id: "bookmark-set",
    name: "Circle Bookmark Set",
    category: "Reading tools",
    priceLabel: "150 ETB",
    description:
      "Three sturdy bookmarks carrying the Read & Revive / አንባቢ mark, one for the current book and two for the next ones on your shelf.",
    details: [
      "Set of three",
      "Thick matte card",
      "Orange, cream, and ink designs",
    ],
    icon: "bookmark",
  },
  {
    isMock: true,
    id: "reading-tote",
    name: "Reading Tote",
    category: "Carry",
    priceLabel: "600 ETB",
    description:
      "A canvas tote big enough for two books, a journal, and a pen, so the current read can come with you.",
    details: ["Heavy cotton canvas", "Inner pocket", "Printed tagline"],
    icon: "bookStack",
  },
  {
    isMock: true,
    id: "cycle-book-copy",
    name: "Current Cycle Book",
    category: "Books",
    priceLabel: "Ask for price",
    description:
      "A copy of the book the circle is reading now, for readers who want to join the cycle without hunting for an edition.",
    details: [
      "Edition confirmed on order",
      "Limited copies",
      "Pairs with the cycle timeline",
    ],
    icon: "openBook",
  },
];

export const shopOrderSteps: readonly ShopOrderStep[] = [
  {
    title: "Choose",
    description: "Pick the items you want from the shelf below.",
  },
  {
    title: "Message",
    description: "Send the item names to the team on Telegram.",
  },
  {
    title: "Confirm",
    description: "Agree on payment and pickup or delivery details together.",
  },
];
export const learnGuides: readonly LearnGuide[] = [
  {
    isMock: true,
    id: "reading-deeply",
    title: "How to read deeply",
    category: "Reading",
    readingTime: "4 min read",
    description:
      "Slow down enough for a book to change your questions, not just fill your time.",
    steps: [
      "Set a fixed time and a phone-free place for each session.",
      "Read the cycle's weekly target in two or three sittings.",
      "Underline one sentence per sitting that you want to argue with.",
    ],
    icon: "openBook",
  },
  {
    isMock: true,
    id: "taking-notes",
    title: "Notes that you will reuse",
    category: "Notes",
    readingTime: "3 min read",
    description:
      "Short, honest notes make discussions easier and reflections faster to write.",
    steps: [
      "Write the page number and one line in your own words.",
      "Add a question, not just a summary.",
      "Review your notes before each discussion.",
    ],
    icon: "notebook",
  },
  {
    isMock: true,
    id: "joining-discussion",
    title: "Joining a discussion well",
    category: "Discussion",
    readingTime: "3 min read",
    description:
      "Good discussion is generous listening plus one clear contribution.",
    steps: [
      "Answer the weekly prompt before reading other replies.",
      "Respond to a specific idea, not to a person.",
      "Ask one follow-up question that keeps the thread moving.",
    ],
    icon: "discussion",
  },
  {
    isMock: true,
    id: "writing-reflection",
    title: "Writing your reflection",
    category: "Writing",
    readingTime: "5 min read",
    description:
      "Turn what you read and discussed into a short piece other readers can learn from.",
    steps: [
      "Start from one idea that changed how you act or think.",
      "Show a moment from your own life where it applied.",
      "End with the question you are still carrying.",
    ],
    icon: "lightBulb",
  },
];
