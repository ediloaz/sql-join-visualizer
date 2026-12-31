import { JoinPage, joinPageMetadata } from "@/components/join/join-page";

export const metadata = joinPageMetadata("en");

export default function Home() {
  return <JoinPage lang="en" />;
}
