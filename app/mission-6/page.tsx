import InteractiveMission from "@/components/breach/InteractiveMission";

export const metadata = {
  title: "Mission 06: The Stolen Credentials | BREACH",
  description: "Use a simulated Linux terminal to investigate authentication logs and identify a compromised account.",
};

export default function MissionSixPage() {
  return <InteractiveMission mode="linux" />;
}

