export type Certification = {
  name: string;
  issuer: string;
  year: string;
  image?: string;
  visible?: boolean;
};

export const certifications: Certification[] = [
  {
    name: "Winner — Hack Node by BlockseBlock",
    issuer: "BlockseBlock",
    year: "Jun 2026",
    image: "/certs/Hack Node.png",
  },
  {
    name: "Rank 3 — Samsung Galaxy AI Treasure Hunt 2026",
    issuer: "Samsung",
    year: "Jun 2026",
    image: "/certs/Samsung Galaxy.png",
  },
  {
    name: "Participant — ChatGPT Codex Hackathon 2026",
    issuer: "BlockseBlock",
    year: "Aug 2026",
    image: "/certs/ChatGpt Codex.png",
  },
  {
    name: "Reached Round 2 — FAR AWAY by Zuup",
    issuer: "Zuup",
    year: "Jul 2026",
    image: "/certs/Far Away.png",
  },
  {
    name: "Finalist — HaxPlore, CodeFest IIT BHU",
    issuer: "IIT BHU",
    year: "Feb 2026",
    image: "/certs/haxplore.png",
  },
  {
    name: "Finalist — Hacksagon 2026",
    issuer: "ABV-IIITM IEEE",
    year: "Apr 2026",
    image: "/certs/HackSagon.png",
  },
  {
    name: "Finalist — East India Blockchain Summit 2.0",
    issuer: "IIT Kharagpur",
    year: "Jan 2026",
    image: "/certs/EIBS.png",
  },
  {
    name: "Semi-Finalist — ET GEN-AI Hackathon",
    issuer: "Economic Times",
    year: "Jun 2025",
    image: "/certs/ET GenAI.png",
  },
  {
    name: "Participant — HCL GUVI India AI Impact Buildathon",
    issuer: "HCL GUVI",
    year: "Feb 2026",
    image: "/certs/HCL GUVI.png",
  },
  {
    name: "State Rank 15 — Indian Talent National Olympiad (Cyber)",
    issuer: "Indian Talent Olympiad",
    year: "2019",
    image: "/certs/State Rank 15.jpg",
  },
  {
    name: "State Rank 21 — Indian Talent National Olympiad (Science)",
    issuer: "Indian Talent Olympiad",
    year: "2018",
    image: "/certs/State Rank 21.jpg",
  },
  {
    name: "Class Topper — Indian Talent Olympiad (Maths, Science, Cyber & Drawing)",
    issuer: "Indian Talent Olympiad",
    year: "2017",
    image: "/certs/Class Topper.png",
  },
];
