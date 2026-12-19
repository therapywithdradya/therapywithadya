import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Website editor" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
