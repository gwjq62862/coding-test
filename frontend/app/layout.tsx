import "./globals.css";
import { UserProvider } from "@/hooks/useUser";
import AppNav from "@/components/AppNav";
import { ClientOnly } from "@/components/ClinetOnly";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          <ClientOnly>
<AppNav />
          </ClientOnly>
          

          {children}
        </UserProvider>
      </body>
    </html>
  );
}
