import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./globals.css";
import { Provider } from "./provider";
export const metadata = {
  title: "Zhixing Hub · UWC Changshu China",
  description: "Discover student-led activities at UWC Changshu China.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
