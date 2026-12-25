export type CodingProfile = {
  platform: string;
  handle: string;
  stat: string;
  url: string;
  visible?: boolean;
};

export const codingProfiles: CodingProfile[] = [
  { platform: "GitHub", handle: "@Ambivert01", stat: "", url: "https://github.com/Ambivert01" },
  { platform: "LeetCode", handle: "—", stat: "Update soon", url: "#" },
  { platform: "Codeforces", handle: "—", stat: "Update soon", url: "#" },
  { platform: "HackerRank", handle: "—", stat: "Update soon", url: "#" },
];
