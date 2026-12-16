import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <AuthPage
      title="Log in to book a session"
      intro="New here? Choose “Sign up” to create an account with your email or Google."
    >
      <SignIn />
    </AuthPage>
  );
}
