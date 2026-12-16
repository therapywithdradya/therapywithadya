import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <AuthPage
      title="Create your account"
      intro="Your account holds only your contact details and bookings. Anything you discuss in a session is never stored on this website."
    >
      <SignUp />
    </AuthPage>
  );
}
