import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "全息展示柜视频共创平台",
  description: "面向横屏 16:9 全息展示柜的机甲视频背景创作工作台"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="app-frame">{children}</div>
      </body>
    </html>
  );
}
