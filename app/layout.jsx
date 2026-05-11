import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { NavLink } from "../components/_ui/nav-link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Motos Luis",
  description: "Gestion visual de motos y alquileres",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-100 text-slate-950">
        <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6">
          <header className="mb-6 rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="text-lg font-semibold text-slate-900">
                Motos Luis
              </Link>

              <nav className="flex flex-wrap gap-2">
                <NavLink href="/motos">Motos</NavLink>
                <NavLink href="/motos-alquiladas">
                  Motos alquiladas
                </NavLink>
              </nav>
            </div>
          </header>

          <main className="flex-1">
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
