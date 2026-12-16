import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminSetupForm } from "@/components/admin/AdminSetupForm";
import { prisma } from "@/lib/prisma";

async function SetupGate() {
  const adminCount = await prisma.adminUser.count();
  if (adminCount > 0) {
    redirect("/admin/login");
  }
  const requiresSetupToken = Boolean(process.env.ADMIN_SETUP_TOKEN?.trim());
  return <AdminSetupForm requiresSetupToken={requiresSetupToken} />;
}

export default function AdminSetupPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-canvas bg-architectural-grid flex items-center justify-center px-4 py-12"
    >
      <Suspense
        fallback={
          <div className="font-mono text-xs text-accent">
            Checking initialization state...
          </div>
        }
      >
        <SetupGate />
      </Suspense>
    </main>
  );
}
