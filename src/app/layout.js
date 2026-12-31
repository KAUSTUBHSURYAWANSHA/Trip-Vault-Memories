import "./globals.css";
import { GlassNavigation } from "@/components/GlassNavigation";

export const metadata = {
  title: "Trip Vault",
  description: "A travel photo journal and interactive destination map.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col"><GlassNavigation>{children}</GlassNavigation></body>
    </html>
  );
}
