/** Clerk's forms in the site's colours and type. Values come from globals.css. */
export const clerkAppearance = {
  variables: {
    colorPrimary: "#171717",
    colorPrimaryForeground: "#ffffff",
    colorForeground: "#171717",
    colorMutedForeground: "#525252",
    colorBackground: "#ffffff",
    colorInput: "#ffffff",
    colorInputForeground: "#171717",
    colorDanger: "#b91c1c",
    colorSuccess: "#476345",
    colorRing: "#a9596b",
    borderRadius: "12px",
    fontFamily: "var(--font-sans)",
    fontSize: "0.9375rem",
  },
};

/** The rest of the site says "Log in", so Clerk's forms do too. */
export const clerkLocalization = {
  signIn: {
    start: {
      title: "Log in",
      subtitle: "Use the email or Google account you signed up with.",
    },
  },
  signUp: {
    start: {
      title: "Sign up",
      subtitle: "Use your email or Google account.",
      actionLink: "Log in",
    },
  },
};
