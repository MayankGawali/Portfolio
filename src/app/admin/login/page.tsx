import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function LoginGate() {
  const adminCount = await prisma.adminUser.count();
  if (adminCount === 0) {
    redirect("/admin/setup");
  }
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-canvas bg-architectural-grid flex items-center justify-center px-4 py-12"
    >
      <Suspense
        fallback={
          <div className="font-mono text-xs text-accent">
            Verifying session...
          </div>
        }
      >
        <LoginGate />
      </Suspense>
    </main>
  );
}
