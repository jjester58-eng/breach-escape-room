import MissionTwoClient from "./mission-client";
import RoomEntry from "@/components/breach/RoomEntry";

export const metadata = {
  title: "Mission 02: The Impostor | BREACH",
  description: "Investigate simulated digital identities, TLS certificates, and public key infrastructure.",
};

export default function MissionTwoPage() {
  return <RoomEntry mission="mission-2"><MissionTwoClient /></RoomEntry>;
}
