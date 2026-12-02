import MissionFiveClient from "./mission-client";
import RoomEntry from "@/components/breach/RoomEntry";

export const metadata = {
  title: "Mission 05: Incident Response | BREACH",
  description: "A fictional incident-response simulation covering assessment, containment, eradication, recovery, and lessons learned.",
};

export default function MissionFivePage() {
  return <RoomEntry mission="mission-5"><MissionFiveClient /></RoomEntry>;
}
