import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/vazirmatn/900.css";
import "./style.css";
export const metadata = {
  title: "بهار سینما | معرفی فیلم و سریال",
  description:
    "فیلم و سریال پیدا کنید، تریلر ببینید و فهرست تماشای خود را بسازید.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
