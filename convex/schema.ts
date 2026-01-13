import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const applicationTables = {
  // جدول الموظفين
  employees: defineTable({
    userId: v.id("users"),
    name: v.string(),
    role: v.union(
      v.literal("principal"), // مدير المدرسة
      v.literal("teacher"), // معلم
      v.literal("staff") // موظف
    ),
    department: v.optional(v.string()),
    phone: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  // جدول التصنيفات
  categories: defineTable({
    name: v.string(),
    color: v.string(),
    description: v.optional(v.string()),
  }),

  // جدول المهام
  tasks: defineTable({
    name: v.string(),
    categoryId: v.id("categories"),
    description: v.string(),
    assignedTo: v.id("employees"),
    createdBy: v.id("employees"),
    finalDeadline: v.number(), // timestamp
    completionMethods: v.array(
      v.union(
        v.literal("text"),
        v.literal("images"),
        v.literal("videos"),
        v.literal("files")
      )
    ),
    status: v.union(
      v.literal("draft"), // مسودة
      v.literal("active"), // نشطة
      v.literal("completed"), // مكتملة
      v.literal("overdue") // متأخرة
    ),
  })
    .index("by_assigned", ["assignedTo"])
    .index("by_category", ["categoryId"])
    .index("by_status", ["status"])
    .index("by_created_by", ["createdBy"]),

  // جدول مراحل المهام
  taskStages: defineTable({
    taskId: v.id("tasks"),
    name: v.string(),
    description: v.optional(v.string()),
    deadline: v.number(), // timestamp
    order: v.number(),
    isCompleted: v.boolean(),
    completedAt: v.optional(v.number()),
  }).index("by_task", ["taskId"]),

  // جدول إنجازات المهام
  taskSubmissions: defineTable({
    taskId: v.id("tasks"),
    stageId: v.optional(v.id("taskStages")),
    submittedBy: v.id("employees"),
    type: v.union(
      v.literal("text"),
      v.literal("images"),
      v.literal("videos"),
      v.literal("files")
    ),
    content: v.string(), // نص أو رابط الملف
    notes: v.optional(v.string()),
  })
    .index("by_task", ["taskId"])
    .index("by_stage", ["stageId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
