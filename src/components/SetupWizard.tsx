import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { School, User, FolderOpen } from "lucide-react";

interface SetupWizardProps {
  onComplete: () => void;
}

export function SetupWizard({ onComplete }: SetupWizardProps) {
  const [step, setStep] = useState(1);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRole, setEmployeeRole] = useState<"principal" | "teacher" | "staff">("principal");
  const [categories, setCategories] = useState([
    { name: "إداري", color: "#3B82F6" },
    { name: "تعليمي", color: "#10B981" },
    { name: "صيانة", color: "#F59E0B" },
  ]);

  const createEmployee = useMutation(api.employees.createEmployee);
  const createCategory = useMutation(api.categories.createCategory);

  const handleEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createEmployee({
        name: employeeName,
        role: employeeRole,
      });
      toast.success("تم إنشاء الملف الشخصي بنجاح");
      setStep(2);
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const handleCategoriesSubmit = async () => {
    try {
      for (const cat of categories) {
        await createCategory({
          name: cat.name,
          color: cat.color,
        });
      }
      toast.success("تم إعداد النظام بنجاح");
      onComplete();
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <School className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            مرحباً بك في نظام إدارة العمل المدرسي
          </h1>
          <p className="text-gray-600">دعنا نقوم بإعداد حسابك</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              1
            </div>
            <div className={`w-20 h-1 ${step >= 2 ? "bg-blue-600" : "bg-gray-200"}`}></div>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 2
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              2
            </div>
          </div>
        </div>

        {step === 1 && (
          <form onSubmit={handleEmployeeSubmit} className="space-y-6">
            <div className="text-center mb-6">
              <User className="w-12 h-12 mx-auto mb-3 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">معلوماتك الشخصية</h2>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                الاسم الكامل
              </label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                placeholder="أدخل اسمك الكامل"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                الوظيفة
              </label>
              <select
                value={employeeRole}
                onChange={(e) => setEmployeeRole(e.target.value as any)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              >
                <option value="principal">مدير المدرسة</option>
                <option value="teacher">معلم</option>
                <option value="staff">موظف</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              التالي
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <FolderOpen className="w-12 h-12 mx-auto mb-3 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">التصنيفات الافتراضية</h2>
              <p className="text-gray-600 mt-2">سنقوم بإنشاء هذه التصنيفات لك</p>
            </div>

            <div className="space-y-3">
              {categories.map((cat, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div
                    className="w-8 h-8 rounded-lg"
                    style={{ backgroundColor: cat.color }}
                  ></div>
                  <span className="font-semibold text-gray-900">{cat.name}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleCategoriesSubmit}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              إنهاء الإعداد
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
