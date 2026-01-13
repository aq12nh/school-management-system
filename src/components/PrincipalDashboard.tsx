import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { TaskList } from "./TaskList";
import { CreateTaskModal } from "./CreateTaskModal";
import { Plus, LayoutDashboard, ListTodo, Users, FolderOpen } from "lucide-react";
import { toast } from "sonner";

export function PrincipalDashboard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "byEmployee" | "byCategory" | "byStatus">("all");
  
  const tasks = useQuery(api.tasks.listTasks);
  const employees = useQuery(api.employees.listEmployees);
  const categories = useQuery(api.categories.listCategories);

  const activeTasks = tasks?.filter(t => t.status === "active") || [];
  const completedTasks = tasks?.filter(t => t.status === "completed") || [];
  const draftTasks = tasks?.filter(t => t.status === "draft") || [];
  const overdueTasks = tasks?.filter(t => t.status === "overdue") || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section with Video Background */}
      <div className="relative h-[400px] overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="https://videos.pexels.com/video-files/5762191/5762191-hd_1920_1080_24fps.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/70 to-indigo-900/80"></div>
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-center animate-fadeIn">
            لوحة تحكم مدير المدرسة
          </h1>
          <p className="text-xl md:text-2xl text-center mb-8 animate-fadeIn" style={{ animationDelay: "0.2s" }}>
            إدارة المهام والموظفين بكفاءة عالية
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all animate-fadeIn"
            style={{ animationDelay: "0.4s" }}
          >
            <Plus className="w-6 h-6" />
            إنشاء مهمة جديدة
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 -mt-20 relative z-20 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 animate-slideIn">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <ListTodo className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-blue-600">{activeTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-medium">المهام النشطة</h3>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 animate-slideIn" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-green-600">{completedTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-medium">المهام المكتملة</h3>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 animate-slideIn" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-yellow-600">{draftTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-medium">المسودات</h3>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 animate-slideIn" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-purple-600">{employees?.length || 0}</span>
            </div>
            <h3 className="text-gray-600 font-medium">الموظفين</h3>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-800">إدارة المهام</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5" />
              مهمة جديدة
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeTab === "all"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              جميع المهام
            </button>
            <button
              onClick={() => setActiveTab("byEmployee")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeTab === "byEmployee"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              حسب الموظف
            </button>
            <button
              onClick={() => setActiveTab("byCategory")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeTab === "byCategory"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              حسب التصنيف
            </button>
            <button
              onClick={() => setActiveTab("byStatus")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
                activeTab === "byStatus"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              حسب الحالة
            </button>
          </div>

          {/* Task List */}
          <TaskList tasks={tasks} activeTab={activeTab} />
        </div>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}
