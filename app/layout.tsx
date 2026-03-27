import "./globals.css";
import { AuthProvider } from "@/components/providers/auth-provider";
import { AuthLoadingOverlay } from "@/components/ui/auth-loading-overlay";

export const metadata = {
  title: "OmoFlow Events",
  description: "Premium event platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AuthLoadingOverlay />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}