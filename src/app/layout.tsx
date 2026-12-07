import type { Metadata } from "next";
import { StoreProvider } from "@/components/store-provider";
import "./globals.css";
export const metadata: Metadata = { title: "Справочник пользователей", description: "Контакты и профили пользователей" };
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="ru"><body><main className="container"><StoreProvider>{children}</StoreProvider></main></body></html>;
}
