import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TicketDetailClient } from "@/components/forms/TicketDetailClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Support Ticket",
  robots: { index: false, follow: false },
};

export default async function SupportTicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Support", href: "/support" },
          { label: code },
        ]}
      />
      <TicketDetailClient code={code} initialToken={sp.token} />
    </div>
  );
}
