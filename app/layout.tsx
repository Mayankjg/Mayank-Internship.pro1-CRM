import type { Metadata } from "next";
import { Poppins, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FoodChow CRM - Customer Relationship Management",
  description: "AI-powered CRM designed for high-performance sales teams",
  icons: {
    icon: [
      {
        url: "/Foodchow CRM Logo.png",
        type: "image/png",
      },
    ],
    shortcut: "/Foodchow CRM Logo.png",
    apple: "/Foodchow CRM Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${dmSerifDisplay.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
