import MissionFourClient from "./mission-client";
import RoomEntry from "@/components/breach/RoomEntry";

export const metadata = {
  title: "Mission 04: Network Under Attack | BREACH",
  description: "A timed, fictional network incident-response investigation with packet evidence and a live heatmap.",
};

export default function MissionFourPage() {
  return <RoomEntry mission="mission-4"><MissionFourClient /></RoomEntry>;
}
