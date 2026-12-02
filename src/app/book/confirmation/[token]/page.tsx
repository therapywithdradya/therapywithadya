import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ConfirmationView } from "./confirmation-view";

export const metadata: Metadata = {
  title: "Booking Confirmation | Dr. Adya Vats Practice",
  description: "View your verified session booking confirmation and appointment details.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FBF7EF] via-[#FAF0F1] to-[#F1F5EF] py-16 md:py-24">
      <Container>
        <ConfirmationView token={token} />
      </Container>
    </div>
  );
}
