import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { PrincipalDashboard } from "./components/PrincipalDashboard";
import { SetupWizard } from "./components/SetupWizard";
import { useState } from "react";
import { School, LogOut } from "lucide-react";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Authenticated>
        <AuthenticatedApp />
      </Authenticated>
      <Unauthenticated>
        <UnauthenticatedApp />
      </Unauthenticated>
      <Toaster position="top-center" richColors />
    </div>
  );
}

function AuthenticatedApp() {
  const currentEmployee = useQuery(api.employees.getCurrentEmployee);
  const [showSetup, setShowSetup] = useState(false);

  if (currentEmployee === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!currentEmployee || showSetup) {
    return <SetupWizard onComplete={() => setShowSetup(false)} />;
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
              <School className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">نظام إدارة العمل المدرسي</h1>
              <p className="text-xs text-gray-600">{currentEmployee.name}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main>
        {currentEmployee.role === "principal" && <PrincipalDashboard />}
        {currentEmployee.role === "teacher" && (
          <div className="max-w-7xl mx-auto px-4 py-12 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              لوحة تحكم المعلم
            </h2>
            <p className="text-gray-600">قريباً...</p>
          </div>
        )}
        {currentEmployee.role === "staff" && (
          <div className="max-w-7xl mx-auto px-4 py-12 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              لوحة تحكم الموظف
            </h2>
            <p className="text-gray-600">قريباً...</p>
          </div>
        )}
      </main>
    </div>
  );
}

function UnauthenticatedApp() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl">
            <School className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            نظام إدارة العمل المدرسي
          </h1>
          <p className="text-gray-600">سجل الدخول للوصول إلى لوحة التحكم</p>
        </div>
        <SignInForm />
      </div>
    </div>
  );
}
