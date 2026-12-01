import React from "react";
import { headers } from "next/headers";
import AdminAuthGuard from "@/components/admin/AdminAuthGuard";

export const metadata = {
  title: "Jivanjor CMS Admin Panel",
  description: "Secure Content Management System for Jivanjor",
};

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;

  return (
    <div id="admin-root" className="w-full min-h-screen bg-surface text-foreground dark:bg-zinc-950 dark:text-zinc-50 flex flex-col">
      {/* Script to ensure light theme is default for admin panel unless dark mode is explicitly stored */}
      <script
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              try {
                var theme = localStorage.getItem('jivanjor_admin_theme');
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();
          `,
        }}
      />
      <AdminAuthGuard>
        {children}
      </AdminAuthGuard>
    </div>
  );
}
