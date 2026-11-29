import "./globals.css";
import localFont from "next/font/local";

// Self-hosted from the pretendard package: one variable file covers every weight the screens use.
const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "Apple SD Gothic Neo", "sans-serif"],
});

export const metadata = { title: "prd-interview" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={pretendard.className}>
      <body>{children}</body>
    </html>
  );
}
