import { Suspense } from "react";
import { AdminStudio } from "@/components/admin/AdminStudio";
import { requireAdminPage } from "@/lib/auth";

async function ProtectedAdminContent() {
  const admin = await requireAdminPage();
  return <AdminStudio adminName={admin.name} adminEmail={admin.email} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Verifying Studio Session...
        </div>
      }
    >
      <ProtectedAdminContent />
    </Suspense>
  );
}
