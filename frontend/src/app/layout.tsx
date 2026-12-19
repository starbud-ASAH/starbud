import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import { HashRedirect } from "@/components/HashRedirect";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const siteName = "Warkop Starbud";
const siteDescription =
  "Warung kopi tradisional dengan aroma asap kayu pilihan dan biji kopi lokal yang disangrai dengan tangan di Citra Niaga, Samarinda.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Warkop Starbud — Kopi Kayu Bakar Citra Niaga",
    template: "%s · Warkop Starbud",
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "Warkop Starbud",
    "warkop Samarinda",
    "kopi kayu bakar",
    "kedai kopi Citra Niaga",
    "kopi Samarinda",
    "kuliner Samarinda",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  icons: {
    icon: [{ url: "/images/logo.png", type: "image/png" }],
    shortcut: "/images/logo.png",
    apple: "/images/logo.webp",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName,
    title: "Warkop Starbud — Kopi Kayu Bakar Citra Niaga",
    description: siteDescription,
    images: [
      {
        url: "/images/logo.webp",
        alt: "Logo Warkop Starbud",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Warkop Starbud — Kopi Kayu Bakar Citra Niaga",
    description: siteDescription,
    images: ["/images/logo.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

const themeInitScript = `(function(){var t="dark";try{var l=window.localStorage;l.removeItem("sb_theme");t=l.getItem("sb_theme_v2")==="light"?"light":"dark";}catch(_){}var e=document.documentElement;e.setAttribute("data-theme",t);e.style.colorScheme=t;})();`;

const extensionAttrInitScript = `(function(){var a="fdprocessedid";function clean(node){if(!node||node.nodeType!==1)return;if(node.hasAttribute(a))node.removeAttribute(a);if(node.querySelectorAll){var list=node.querySelectorAll("["+a+"]");for(var i=0;i<list.length;i+=1)list[i].removeAttribute(a);}}function scan(){clean(document.documentElement);}try{new MutationObserver(function(records){for(var i=0;i<records.length;i+=1){var record=records[i];if(record.type==="attributes"){clean(record.target);}else{for(var j=0;j<record.addedNodes.length;j+=1)clean(record.addedNodes[j]);}}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:[a]});}catch(_){}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",scan,{once:true});}else{scan();}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={hankenGrotesk.variable}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <Script id="extension-attr-init" strategy="beforeInteractive">
          {extensionAttrInitScript}
        </Script>
      </head>
      <body>
        <ThemeProvider>
          <HashRedirect />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
