import MissionThreeClient from "./mission-client";
import RoomEntry from "@/components/breach/RoomEntry";

export const metadata = {
  title: "Mission 03: Hidden Evidence | BREACH",
  description: "Verify digital evidence, uncover hidden image data, and decode a recovered communication.",
};

export default function MissionThreePage() {
  return <RoomEntry mission="mission-3"><MissionThreeClient /></RoomEntry>;
}
