export type Testimonial = {
  quote: string;
  name: string;
  title: string;
  avatarInitials: string;
  visible?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    quote: "[What they said about working with you — one to two sentences, specific, not generic praise.]",
    name: "[Name]",
    title: "[Role, Company]",
    avatarInitials: "XX",
  },
  {
    quote: "[Second testimonial — different angle: speed, rigor, communication, ownership.]",
    name: "[Name]",
    title: "[Role, Company]",
    avatarInitials: "XX",
  },
  {
    quote: "[Third testimonial.]",
    name: "[Name]",
    title: "[Role, Company]",
    avatarInitials: "XX",
  },
];
