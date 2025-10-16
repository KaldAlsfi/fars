import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  roleId: varchar("role_id").references(() => roles.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Roles table
export const roles = pgTable("roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Permissions table
export const permissions = pgTable("permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roleId: varchar("role_id").references(() => roles.id),
  permissionType: text("permission_type").notNull(), // "VIEW" or "PROCEDURE"
  objectName: text("object_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Oracle Connection Config table
export const oracleConnections = pgTable("oracle_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  host: text("host").notNull(),
  port: text("port").notNull(),
  serviceName: text("service_name").notNull(),
  username: text("username").notNull(),
  password: text("password").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  lastTested: timestamp("last_tested"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Audit Log table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(), // "EXECUTE_PROCEDURE", "VIEW_REPORT", etc.
  objectType: text("object_type").notNull(), // "PROCEDURE", "VIEW"
  objectName: text("object_name").notNull(),
  parameters: text("parameters"), // JSON string of parameters
  resultStatus: text("result_status").notNull(), // "SUCCESS", "ERROR"
  errorMessage: text("error_message"),
  executedAt: timestamp("executed_at").defaultNow(),
});

// Settings table
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertRoleSchema = createInsertSchema(roles).omit({ id: true, createdAt: true });
export const insertPermissionSchema = createInsertSchema(permissions).omit({ id: true, createdAt: true });
export const insertOracleConnectionSchema = createInsertSchema(oracleConnections).omit({ id: true, createdAt: true, lastTested: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, executedAt: true });
export const insertSettingSchema = createInsertSchema(settings).omit({ id: true, updatedAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Role = typeof roles.$inferSelect;
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Permission = typeof permissions.$inferSelect;
export type InsertPermission = z.infer<typeof insertPermissionSchema>;
export type OracleConnection = typeof oracleConnections.$inferSelect;
export type InsertOracleConnection = z.infer<typeof insertOracleConnectionSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;

// Additional types for Oracle data
export interface OracleView {
  viewName: string;
  columns: OracleColumn[];
}

export interface OracleColumn {
  name: string;
  dataType: string;
}

export interface OracleProcedure {
  procedureName: string;
  parameters: OracleProcedureParameter[];
}

export interface OracleProcedureParameter {
  argumentName: string;
  dataType: string;
  inOut: string;
}

export interface ViewData {
  columns: string[];
  rows: any[];
  totalCount: number;
}

export interface FilterCondition {
  column: string;
  operator: string;
  value: string;
}

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  viewCount?: number;
  procedureCount?: number;
}
