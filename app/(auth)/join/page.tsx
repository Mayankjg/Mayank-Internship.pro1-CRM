import type { Metadata } from "next";
import { JoinHandler } from "./join-handler";

export const metadata: Metadata = {
  title: "Accept Invitation | FoodChow Sales CRM",
  description: "Accept your invitation to join an organization on FoodChow Sales CRM.",
};

interface JoinPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function JoinPage({ searchParams }: JoinPageProps) {
  const { token } = await searchParams;

  return <JoinHandler token={token ?? null} />;
}
