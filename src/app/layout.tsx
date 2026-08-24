import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sobachkin — Digital Career Playground",
  description:
    "Try real digital roles. Solve a problem. Help a customer. One fictional workday at Chihuahua Club, guided by a senior product chihuahua.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
