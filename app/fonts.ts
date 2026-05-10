import { Space_Grotesk, Ledger, Stack_Sans_Notch } from "next/font/google";

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const ledger = Ledger({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ledger",
  display: "swap",
});

export const stackSansNotch = Stack_Sans_Notch({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-stack-sans-notch",
  display: "swap",
});
