import { FileText, Info, LifeBuoy, Lock, Mail, Puzzle, ShieldCheck, Sparkles, Tag } from "lucide-react";

/** Footer pages. `x` is the link's centre in the desktop mockup; `mobile` keeps it on phones. */
export const PAGES = [
  {
    slug: "about", title: "About", x: 477, icon: Info, mobile: true,
    teaser: "Meet the idea behind an OS built to get work shipped.",
    points: [
      ["One delivery OS", "Wazeer brings planning, building and delivery into a single platform."],
      ["AI at the core", "Go from ideation to execution with AI alongside your team."],
      ["Built for modern teams", "Operations and outcomes stay connected to the work behind them."],
    ],
  },
  {
    slug: "features", title: "Features", x: 595, icon: Sparkles, mobile: true,
    teaser: "See AI take your plan from first idea to done.",
    points: [
      ["AI chat", "Plan a project, check delivery status or draft an update by asking."],
      ["Connected tools", "GitHub, Jira, Slack, Google Drive, Notion and Figma in one project."],
      ["Delivery dashboard", "See progress, work by status, risks and what is next."],
    ],
  },
  {
    slug: "solutions", title: "Solutions", x: 727, icon: Puzzle, mobile: false,
    teaser: "Find the playbook that fits how your team works.",
    points: [
      ["Product teams", "Keep requirements, sprints and deliverables together."],
      ["Engineering teams", "Tie code, pull requests and releases to the plan."],
      ["Operations teams", "Automate routine follow-ups and track outcomes."],
    ],
  },
  {
    slug: "pricing", title: "Pricing", x: 850, icon: Tag, mobile: true,
    teaser: "Pick the plan that matches your team’s ambition.",
    points: [["Plans are on the way", "Pricing has not been announced yet. Check back soon."]],
  },
  {
    slug: "security", title: "Security", x: 968, icon: ShieldCheck, mobile: false,
    teaser: "Peek behind the shield that guards your work.",
    points: [
      ["Role-based access", "People see what their role calls for."],
      ["Auditable", "Access is designed to be traceable."],
    ],
  },
  {
    slug: "help", title: "Help", x: 1077, icon: LifeBuoy, mobile: false,
    teaser: "Stuck? Your next breakthrough is one answer away.",
    points: [["Guides are on the way", "Help articles are being written."]],
  },
  {
    slug: "contact", title: "Contact", x: 1187, icon: Mail, mobile: true,
    teaser: "Got an idea or a question? We’d love to hear it.",
    points: [["Contact details are on the way", "Our contact channels will be listed here."]],
  },
  {
    slug: "privacy", title: "Privacy", x: 1452, icon: Lock, mobile: false,
    teaser: "Your data, your business. See how we treat it.",
    points: [["Policy in progress", "The privacy policy has not been published yet."]],
  },
  {
    slug: "terms", title: "Terms", x: 1565, icon: FileText, mobile: false,
    teaser: "The ground rules, so you can build with confidence.",
    points: [["Terms in progress", "The terms of use have not been published yet."]],
  },
];
