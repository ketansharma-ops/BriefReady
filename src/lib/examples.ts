import type { ProjectCategory } from "./types";

export interface SampleRequest {
  id: string;
  label: string;
  category: ProjectCategory;
  note: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "website-basic",
    label: "Business Website",
    category: "Website Development",
    note: "Classic vague client brief",
    text: "I need a modern website for my business. It should have a homepage, services section and contact form. Make it simple, professional and fast on mobile. I want it completed as soon as possible.",
  },
  {
    id: "mobile-app",
    label: "Mobile App",
    category: "Mobile Application",
    note: "Cross-platform scope gaps",
    text: "We want a user-friendly mobile app for iOS and Android where our gym members can book classes and get push notifications before sessions. It should look attractive and integrate with our existing member list. Budget is flexible if it launches soon.",
  },
  {
    id: "uiux-design",
    label: "UI/UX Redesign",
    category: "UI/UX Design",
    note: "Figma deliverable & revision gaps",
    text: "Looking for a UI/UX designer to redesign our checkout flow in Figma. We need wireframes first, then high-fidelity mockups and an interactive prototype for mobile and desktop. Needs to feel clean and easy to use.",
  },
  {
    id: "aiml-data",
    label: "AI/ML Project",
    category: "AI/ML & Data Science",
    note: "Data & accuracy undefined",
    text: "We want an AI model to predict customer churn and show insights in a simple dashboard. We already export monthly CSV reports from our CRM. It needs to be very accurate and ready before next quarter.",
  },
  {
    id: "short-vague",
    label: "Very Short Request",
    category: "Other",
    note: "Extreme ambiguity test",
    text: "Need a nice online platform for my startup ASAP. Let me know cost.",
  },
  {
    id: "ambiguous-cat",
    label: "Mixed / Ambiguous",
    category: "Web Application",
    note: "Website vs Web App vs API",
    text: "We need a client portal connected to our backend REST API where customers can view invoices, plus a public landing page describing our firm. Should be modern and secure.",
  },
];
