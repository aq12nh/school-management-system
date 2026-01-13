import { Id } from "../../convex/_generated/dataModel";
import { Calendar, User, Tag, Clock, FileText, Trash2 } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Task {
  _id: Id<"tasks">;
  name: string;
  description: string;
  status: "draft" | "active" | "completed" | "overdue";
  finalDeadline: number;
  category: any;
  assignedEmployee: any;
  stages: any[];
}

interface TaskListProps {
  tasks: Task[] | undefined;
  activeTab: string;
}

export function TaskList({ tasks, activeTab }: TaskListProps) {
  const deleteTask = useMutation(api.tasks.deleteTask);

  const handleDelete = async (taskId: Id<"tasks">) => {
    try {
      await deleteTask({ taskId });
      toast.success("تم حذف المهمة بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ أثناء حذف المهمة";
      toast.error(message);
    }
  };

  if (!tasks) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
          <FileText className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">لا توجد مهام بعد</h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          ابدأ بإنشاء مهمة جديدة لتنظيم العمل في المدرسة
        </p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "نشطة";
      case "completed":
        return "مكتملة";
      case "draft":
        return "مسودة";
      case "overdue":
        return "متأخرة";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-4">
      {tasks.map((task, index) => (
        <div
          key={task._id}
          className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 animate-fadeIn"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{task.name}</h3>
              <p className="text-gray-600 mb-4">{task.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                {getStatusText(task.status)}
              </span>
              <button
                onClick={() => handleDelete(task._id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="حذف المهمة"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center gap-2 text-gray-600">
              <User className="w-5 h-5 text-blue-600" />
              <span className="text-sm">{task.assignedEmployee?.name || "غير محدد"}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Tag className="w-5 h-5 text-purple-600" />
              <span className="text-sm">{task.category?.name || "غير محدد"}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-5 h-5 text-green-600" />
              <span className="text-sm">
                {new Date(task.finalDeadline).toLocaleDateString("ar-SA")}
              </span>
            </div>
          </div>

          {task.stages && task.stages.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                المراحل ({task.stages.length})
              </h4>
              <div className="space-y-2">
                {task.stages.map((stage, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-100"
                  >
                    <span className="text-sm text-gray-700">{stage.name}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(stage.deadline).toLocaleDateString("ar-SA")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
