import teacher1 from "../../assets/images/teacher1.png";

export const CONTACT = {
  phoneDisplay: "047 228 8800",
  phoneHref: "tel:0472288800",
  region: "Sooriyawewa, Sri Lanka",
  hours: "Mon – Sun · 6:30 AM – 7:00 PM",
};

export const NAV_LINKS = [
  { label: "Packages", href: "#packages" },
  { label: "Portal", href: "#portal" },
  { label: "Process", href: "#process" },
  { label: "Instructors", href: "#instructors" },
  { label: "FAQ", href: "#faq" },
];

export const HERO_STATS = [
  { value: "50,000+", label: "Students Licensed", detail: "Since 2010" },
  { value: "99%", label: "Pass Rate", detail: "RMV practical & theory" },
  { value: "15+", label: "Dual-Control Cars", detail: "Maintained weekly" },
  { value: "12+", label: "Years Experience", detail: "Certified instructors" },
];

export const ADVANTAGES = [
  {
    id: "dual-control",
    title: "Dual-Control Safety",
    description:
      "Every training vehicle is fitted with instructor-side brake and clutch pedals so beginners learn calmly in real traffic.",
    tag: "Safety First",
  },
  {
    id: "flexible",
    title: "Flexible Scheduling",
    description:
      "Early morning, evening, and weekend slots tailored around school, university, and work commitments.",
    tag: "7 Days a Week",
  },
  {
    id: "portal",
    title: "24/7 Student Portal",
    description:
      "Access curated video lessons, downloadable study guides, timed RMV mock papers, and our AI Theory Teacher anytime.",
    tag: "Digital Learning",
  },
  {
    id: "rmv-ready",
    title: "RMV Test Mastery",
    description:
      "Structured practice on real test maneuvers, road signs, reverse parking, and examiner checklists before exam day.",
    tag: "99% Pass Rate",
  },
];

export interface TrainingPackage {
  _id: string;
  name: string;
  subtitle: string;
  badge?: string;
  popular?: boolean;
  summary: string;
  idealFor: string;
  durationNote: string;
  highlights: string[];
  syllabus: { title: string; detail: string }[];
  portalAccess: string[];
}

export const PACKAGES: TrainingPackage[] = [
  {
    _id: "basic",
    name: "Basic Package",
    subtitle: "Essential Foundations",
    summary:
      "Practical instruction covering core vehicle control, road signs, RMV test procedures, and defensive driving fundamentals.",
    idealFor: "Learners with some road familiarity preparing for the RMV test.",
    durationNote: "Focused core practical sessions",
    highlights: [
      "Core vehicle handling & lane discipline",
      "Road signs & highway code walkthrough",
      "RMV written & practical test overview",
      "Online Study Guide PDF & mock papers",
    ],
    syllabus: [
      {
        title: "Cockpit & Controls Mastery",
        detail: "Seating, mirror alignment, clutch control, gear transitions, and smooth braking.",
      },
      {
        title: "Road Signs & Rules",
        detail: "Essential regulatory, warning, and informatory road signs tested in Sri Lanka.",
      },
      {
        title: "Test Maneuvers",
        detail: "Guided practice for starting on a slope, reverse parking, and signaling.",
      },
      {
        title: "Exam Readiness Check",
        detail: "One-on-one evaluation covering common RMV trial mistakes.",
      },
    ],
    portalAccess: ["Study Guide Book (PDF)", "RMV Mock Exam Papers"],
  },
  {
    _id: "standard",
    name: "Standard Package",
    subtitle: "Complete Training",
    badge: "Most Popular",
    popular: true,
    summary:
      "Comprehensive driving course combining structured city practice, highway driving experience, mock exams, and full portal access.",
    idealFor: "First-time drivers seeking balanced theory and real-road confidence.",
    durationNote: "Balanced multi-week progression",
    highlights: [
      "Full city, junction & highway training",
      "Mock theory exams with instant scoring",
      "All video tutorials & Study Guide PDF",
      "24/7 Diniru AI Teacher Q&A access",
    ],
    syllabus: [
      {
        title: "Progressive Practical Driving",
        detail: "Step-by-step progression from quiet practice roads to busy town traffic.",
      },
      {
        title: "Highway & Night Awareness",
        detail: "Safe overtaking, following distances, speed judgment, and merging confidence.",
      },
      {
        title: "Full Theory & Mock Tests",
        detail: "Structured RMV past-paper practice with feedback on weak areas.",
      },
      {
        title: "Trial-Day Simulation",
        detail: "Complete mock practical trial mirroring official examiner expectations.",
      },
    ],
    portalAccess: [
      "HD Video Tutorials Library",
      "RMV Mock Exam Papers",
      "Study Guide Book (PDF)",
      "Diniru AI Teacher",
    ],
  },
  {
    _id: "premium",
    name: "Premium Package",
    subtitle: "All-Inclusive Mastery",
    badge: "Priority Support",
    summary:
      "End-to-end personalized training with priority scheduling, intensive mock trials, and dedicated guidance right up to test day.",
    idealFor: "Busy professionals or nervous beginners wanting extra confidence.",
    durationNote: "Flexible priority-booked schedule",
    highlights: [
      "Priority morning, evening & weekend slots",
      "Extra one-on-one highway & parking sessions",
      "Dedicated test-day preparation briefing",
      "Unlimited AI Teacher & full portal access",
    ],
    syllabus: [
      {
        title: "Personalized Assessment Plan",
        detail: "Tailored lesson pacing designed around your current comfort level and goals.",
      },
      {
        title: "Defensive & Real-World Driving",
        detail: "Heavy traffic anticipation, wet-road caution, hill starts, and tight parking.",
      },
      {
        title: "Multiple Mock Practical Trials",
        detail: "Repeat simulated tests until every maneuver feels calm and automatic.",
      },
      {
        title: "Priority Test-Day Guidance",
        detail: "Pre-trial warm-up tips, document checklist, and direct instructor support.",
      },
    ],
    portalAccess: [
      "Priority Instructor Guidance",
      "HD Video Tutorials Library",
      "RMV Mock Exam Papers",
      "Study Guide Book (PDF)",
      "Diniru AI Teacher",
    ],
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Register & Enroll",
    description:
      "Create your free student account online or call our office to choose the package and schedule that suits you.",
  },
  {
    step: "02",
    title: "Theory & AI Prep",
    description:
      "Study road signs with our PDF Guide Book, video tutorials, timed mock exam papers, and Diniru AI Teacher.",
  },
  {
    step: "03",
    title: "Dual-Control Practice",
    description:
      "Build real confidence on town roads, slopes, parking bays, and highways alongside RMV-certified instructors.",
  },
  {
    step: "04",
    title: "Pass With Confidence",
    description:
      "Complete final mock trials and head into your RMV practical examination fully prepared and stress-free.",
  },
];

export interface Instructor {
  name: string;
  role: string;
  licenseCode: string;
  experience: string;
  specialty: string;
  image: string;
  imagePosition: string;
  bio: string;
  highlights: string[];
}

export const INSTRUCTORS: Instructor[] = [
  {
    name: "Mr. Prabath Weerathunga",
    role: "Senior Instructor",
    licenseCode: "RMV/DIR/748",
    experience: "16+ Years",
    specialty: "Heavy & Light Vehicles",
    image: teacher1,
    imagePosition: "object-[center_12%]",
    bio: "Over 16 years guiding thousands of Sri Lankan students through heavy and light vehicle training with calm, methodical coaching.",
    highlights: ["Heavy & Light Classes", "Defensive Driving"],
  },
  {
    name: "Mrs. Nimeshi Lakshara",
    role: "Practical Expert",
    licenseCode: "RMV/DIR/902",
    experience: "10+ Years",
    specialty: "Beginner & RMV Test Prep",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1200&auto=format&fit=crop",
    imagePosition: "object-top",
    bio: "Specializes in helping first-time learners overcome road anxiety and master every maneuver tested on RMV exam day.",
    highlights: ["Beginner Specialist", "RMV Mock Trials"],
  },
];

export const MOCK_QUIZ = {
  question:
    "When approaching an unmarked pedestrian crossing where a pedestrian has stepped onto the road, what must you do?",
  options: [
    "Sound the horn and maintain your speed",
    "Slow down and stop safely to give way",
    "Overtake the vehicle ahead before the crossing",
    "Flash headlights to warn the pedestrian to wait",
  ],
  correctIndex: 1,
  explanation:
    "Under Sri Lanka's road rules, drivers must slow down and stop completely to yield to pedestrians crossing at a designated pedestrian crossing.",
};

export const PORTAL_VIDEOS = [
  { title: "Clutch Bite Point & Smooth Hill Starts", category: "Practical", duration: "12:40" },
  { title: "Understanding Regulatory Road Signs", category: "Theory", duration: "09:15" },
  { title: "Reverse Parking Step-by-Step Guide", category: "RMV Trial", duration: "11:05" },
  { title: "Defensive Driving at Busy Junctions", category: "Safety", duration: "14:22" },
];

export const FAQS = [
  {
    q: "How do I get access to the online Student Portal?",
    a: "Simply register an account on our website. Once our admin team approves your enrollment, you gain access to video tutorials, RMV mock exam papers, the downloadable Study Guide Book (PDF), and the Diniru AI Teacher.",
  },
  {
    q: "Are all training vehicles dual-controlled?",
    a: "Yes. Every vehicle in our fleet is equipped with instructor-side safety pedals and undergoes regular servicing so first-time drivers can practice safely and confidently.",
  },
  {
    q: "Can I choose morning, evening, or weekend lessons?",
    a: "Absolutely. We operate seven days a week with flexible time slots designed to fit around school, university lectures, and full-time work.",
  },
  {
    q: "Which package is best for a complete beginner?",
    a: "Most first-time drivers choose the Standard Package for its balance of city and highway practicals plus full portal access. If you want extra one-on-one sessions and priority scheduling, the Premium Package is ideal.",
  },
  {
    q: "How do I check current package fees and enroll?",
    a: "Fee structures vary based on vehicle classes and training plans. Create your free student account online or call us directly on 047 228 8800 and our team will walk you through current rates and available batch dates.",
  },
];
