import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { X, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface CreateTaskModalProps {
  onClose: () => void;
}

interface Stage {
  name: string;
  description: string;
  deadline: string;
  order: number;
}

export function CreateTaskModal({ onClose }: CreateTaskModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<Id<"categories"> | "">("");
  const [assignedTo, setAssignedTo] = useState<Id<"employees"> | "">("");
  const [finalDeadline, setFinalDeadline] = useState("");
  const [status, setStatus] = useState<"draft" | "active">("active");
  const [completionMethods, setCompletionMethods] = useState<string[]>(["text"]);
  const [stages, setStages] = useState<Stage[]>([
    { name: "", description: "", deadline: "", order: 0 },
  ]);

  const createTask = useMutation(api.tasks.createTask);
  const categories = useQuery(api.categories.listCategories);
  const employees = useQuery(api.employees.listEmployees);

  const handleAddStage = () => {
    setStages([
      ...stages,
      { name: "", description: "", deadline: "", order: stages.length },
    ]);
  };

  const handleRemoveStage = (index: number) => {
    setStages(stages.filter((_, i) => i !== index));
  };

  const handleStageChange = (index: number, field: keyof Stage, value: string) => {
    const newStages = [...stages];
    newStages[index] = { ...newStages[index], [field]: value };
    setStages(newStages);
  };

  const handleMethodToggle = (method: string) => {
    if (completionMethods.includes(method)) {
      setCompletionMethods(completionMethods.filter((m) => m !== method));
    } else {
      setCompletionMethods([...completionMethods, method]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !categoryId || !assignedTo || !finalDeadline) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    if (completionMethods.length === 0) {
      toast.error("يرجى اختيار طريقة إكمال واحدة على الأقل");
      return;
    }

    try {
      const validStages = stages.filter((s) => s.name && s.deadline);

      await createTask({
        name,
        categoryId: categoryId as Id<"categories">,
        description,
        assignedTo: assignedTo as Id<"employees">,
        finalDeadline: new Date(finalDeadline).getTime(),
        completionMethods: completionMethods as any,
        status,
        stages: validStages.map((s) => ({
          name: s.name,
          description: s.description,
          deadline: new Date(s.deadline).getTime(),
          order: s.order,
        })),
      });

      toast.success(status === "draft" ? "تم حفظ المسودة بنجاح" : "تم إنشاء المهمة بنجاح");
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ أثناء إنشاء المهمة";
      toast.error(message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-2xl font-bold">إنشاء مهمة جديدة</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                اسم المهمة *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                placeholder="أدخل اسم المهمة"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                وصف المهمة
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                placeholder="أدخل وصف المهمة"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  التصنيف *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                >
                  <option value="">اختر التصنيف</option>
                  {categories?.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  الموظف المسؤول *
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                >
                  <option value="">اختر الموظف</option>
                  {employees?.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  التاريخ النهائي *
                </label>
                <input
                  type="date"
                  value={finalDeadline}
                  onChange={(e) => setFinalDeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  الحالة
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                >
                  <option value="active">نشطة</option>
                  <option value="draft">مسودة</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                طرق إكمال المهمة *
              </label>
              <div className="flex flex-wrap gap-3">
                {["text", "images", "videos", "files"].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => handleMethodToggle(method)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      completionMethods.includes(method)
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {method === "text" && "نص"}
                    {method === "images" && "صور"}
                    {method === "videos" && "فيديو"}
                    {method === "files" && "ملفات"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stages */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">مراحل المهمة</h3>
              <button
                type="button"
                onClick={handleAddStage}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                إضافة مرحلة
              </button>
            </div>

            <div className="space-y-4">
              {stages.map((stage, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-700">
                      المرحلة {index + 1}
                    </span>
                    {stages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveStage(index)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={stage.name}
                      onChange={(e) => handleStageChange(index, "name", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                      placeholder="اسم المرحلة"
                    />
                    <input
                      type="text"
                      value={stage.description}
                      onChange={(e) =>
                        handleStageChange(index, "description", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                      placeholder="وصف المرحلة (اختياري)"
                    />
                    <input
                      type="date"
                      value={stage.deadline}
                      onChange={(e) => handleStageChange(index, "deadline", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-6 border-t">
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              {status === "draft" ? "حفظ كمسودة" : "إنشاء المهمة"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
