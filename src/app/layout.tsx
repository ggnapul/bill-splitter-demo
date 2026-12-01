import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";

// Runs before the page is drawn, so a dark page never flashes white.
// It uses the saved choice, or else the computer's setting.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bill Splitter",
  description: "Split a bill, tax, and tip evenly between friends.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* The script runs on the server-made page only. In the browser
            React sees "text/plain" and skips it, which avoids a warning. */}
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body className="relative min-h-full flex flex-col">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>

        <main className="flex-1">{children}</main>

        {/* Required for the course: say this was made for MIS325. */}
        <footer className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Made for MIS325
        </footer>
      </body>
    </html>
  );
}
