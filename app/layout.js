import "./globals.css";

export const metadata = {
  title: "提示词注入演练场",
  description:
    "一个通过实战闯关学习提示词注入攻击与防御的中文演练场。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
