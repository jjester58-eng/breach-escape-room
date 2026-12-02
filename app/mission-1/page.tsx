import MissionOneClient from "./mission-client";
import RoomEntry from "@/components/breach/RoomEntry";

export const metadata = {
  title: "Mission 01: The Infiltration | BREACH",
  description: "Investigate a simulated phishing and initial-access incident.",
};

export default function MissionOnePage() {
  return <RoomEntry mission="mission-1"><MissionOneClient /></RoomEntry>;
}
