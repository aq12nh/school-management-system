import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// الحصول على الموظف الحالي
export const getCurrentEmployee = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const employee = await ctx.db
      .query("employees")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    return employee;
  },
});

// إنشاء موظف جديد
export const createEmployee = mutation({
  args: {
    name: v.string(),
    role: v.union(v.literal("principal"), v.literal("teacher"), v.literal("staff")),
    department: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    const employeeId = await ctx.db.insert("employees", {
      userId,
      name: args.name,
      role: args.role,
      department: args.department,
      phone: args.phone,
    });

    return employeeId;
  },
});

// قائمة جميع الموظفين
export const listEmployees = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const employees = await ctx.db.query("employees").collect();
    return employees;
  },
});

// قائمة الموظفين حسب الدور
export const listEmployeesByRole = query({
  args: {
    role: v.union(v.literal("principal"), v.literal("teacher"), v.literal("staff")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const employees = await ctx.db.query("employees").collect();
    return employees.filter((emp) => emp.role === args.role);
  },
});
