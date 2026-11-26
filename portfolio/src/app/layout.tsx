import type { Metadata, Viewport } from "next";
import { Allura, Anton, Instrument_Serif, Montserrat } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import SparkleCursor from "@/components/ui/SparkleCursor";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const allura = Allura({ variable: "--font-allura", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bhavi Doshi · Visual Designer",
  description:
    "Bhavi Doshi is a visual communication designer and the founder of Bhavii Studio. Branding, packaging, editorial, apparel and app design.",
  openGraph: {
    title: "Bhavi Doshi · Visual Designer",
    description: "visual designer, founder, future.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fffade",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${instrument.variable} ${montserrat.variable} ${allura.variable} antialiased`}
    >
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <SparkleCursor />
      </body>
    </html>
  );
}
