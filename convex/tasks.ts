import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

// إنشاء مهمة جديدة
export const createTask = mutation({
  args: {
    name: v.string(),
    categoryId: v.id("categories"),
    description: v.string(),
    assignedTo: v.id("employees"),
    finalDeadline: v.number(),
    completionMethods: v.array(
      v.union(
        v.literal("text"),
        v.literal("images"),
        v.literal("videos"),
        v.literal("files")
      )
    ),
    status: v.union(
      v.literal("draft"),
      v.literal("active"),
      v.literal("completed"),
      v.literal("overdue")
    ),
    stages: v.array(
      v.object({
        name: v.string(),
        description: v.optional(v.string()),
        deadline: v.number(),
        order: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const currentEmployee = await ctx.db
      .query("employees")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!currentEmployee) {
      throw new ConvexError("لم يتم العثور على بيانات الموظف");
    }

    if (currentEmployee.role !== "principal") {
      throw new ConvexError("فقط مدير المدرسة يمكنه إنشاء المهام");
    }

    const taskId = await ctx.db.insert("tasks", {
      name: args.name,
      categoryId: args.categoryId,
      description: args.description,
      assignedTo: args.assignedTo,
      createdBy: currentEmployee._id,
      finalDeadline: args.finalDeadline,
      completionMethods: args.completionMethods,
      status: args.status,
    });

    // إضافة المراحل
    for (const stage of args.stages) {
      await ctx.db.insert("taskStages", {
        taskId,
        name: stage.name,
        description: stage.description,
        deadline: stage.deadline,
        order: stage.order,
        isCompleted: false,
      });
    }

    return taskId;
  },
});

// تحديث مهمة
export const updateTask = mutation({
  args: {
    taskId: v.id("tasks"),
    name: v.optional(v.string()),
    categoryId: v.optional(v.id("categories")),
    description: v.optional(v.string()),
    assignedTo: v.optional(v.id("employees")),
    finalDeadline: v.optional(v.number()),
    completionMethods: v.optional(
      v.array(
        v.union(
          v.literal("text"),
          v.literal("images"),
          v.literal("videos"),
          v.literal("files")
        )
      )
    ),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("active"),
        v.literal("completed"),
        v.literal("overdue")
      )
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const { taskId, ...updates } = args;
    await ctx.db.patch(taskId, updates);
  },
});

// قائمة جميع المهام
export const listTasks = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const tasks = await ctx.db.query("tasks").order("desc").collect();

    const tasksWithDetails = await Promise.all(
      tasks.map(async (task) => {
        const category = await ctx.db.get(task.categoryId);
        const assignedEmployee = await ctx.db.get(task.assignedTo);
        const stages = await ctx.db
          .query("taskStages")
          .withIndex("by_task", (q) => q.eq("taskId", task._id))
          .collect();

        return {
          ...task,
          category,
          assignedEmployee,
          stages: stages.sort((a, b) => a.order - b.order),
        };
      })
    );

    return tasksWithDetails;
  },
});

// قائمة المهام حسب الموظف
export const listTasksByEmployee = query({
  args: {
    employeeId: v.id("employees"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_assigned", (q) => q.eq("assignedTo", args.employeeId))
      .order("desc")
      .collect();

    const tasksWithDetails = await Promise.all(
      tasks.map(async (task) => {
        const category = await ctx.db.get(task.categoryId);
        const assignedEmployee = await ctx.db.get(task.assignedTo);
        const stages = await ctx.db
          .query("taskStages")
          .withIndex("by_task", (q) => q.eq("taskId", task._id))
          .collect();

        return {
          ...task,
          category,
          assignedEmployee,
          stages: stages.sort((a, b) => a.order - b.order),
        };
      })
    );

    return tasksWithDetails;
  },
});

// قائمة المهام حسب التصنيف
export const listTasksByCategory = query({
  args: {
    categoryId: v.id("categories"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .order("desc")
      .collect();

    const tasksWithDetails = await Promise.all(
      tasks.map(async (task) => {
        const category = await ctx.db.get(task.categoryId);
        const assignedEmployee = await ctx.db.get(task.assignedTo);
        const stages = await ctx.db
          .query("taskStages")
          .withIndex("by_task", (q) => q.eq("taskId", task._id))
          .collect();

        return {
          ...task,
          category,
          assignedEmployee,
          stages: stages.sort((a, b) => a.order - b.order),
        };
      })
    );

    return tasksWithDetails;
  },
});

// قائمة المهام حسب الحالة
export const listTasksByStatus = query({
  args: {
    status: v.union(
      v.literal("draft"),
      v.literal("active"),
      v.literal("completed"),
      v.literal("overdue")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .collect();

    const tasksWithDetails = await Promise.all(
      tasks.map(async (task) => {
        const category = await ctx.db.get(task.categoryId);
        const assignedEmployee = await ctx.db.get(task.assignedTo);
        const stages = await ctx.db
          .query("taskStages")
          .withIndex("by_task", (q) => q.eq("taskId", task._id))
          .collect();

        return {
          ...task,
          category,
          assignedEmployee,
          stages: stages.sort((a, b) => a.order - b.order),
        };
      })
    );

    return tasksWithDetails;
  },
});

// حذف مهمة
export const deleteTask = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // حذف المراحل المرتبطة
    const stages = await ctx.db
      .query("taskStages")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();

    for (const stage of stages) {
      await ctx.db.delete(stage._id);
    }

    // حذف المهمة
    await ctx.db.delete(args.taskId);
  },
});
