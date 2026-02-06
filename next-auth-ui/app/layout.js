
import "./globals.css";



export const metadata = {
  title: "DasAutho",
  description: "Simple Auth-app built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="">
        
        {children}
      </body>
    </html>
  );
}
