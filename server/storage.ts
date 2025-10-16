import {
  type User,
  type InsertUser,
  type Role,
  type InsertRole,
  type Permission,
  type InsertPermission,
  type OracleConnection,
  type InsertOracleConnection,
  type AuditLog,
  type InsertAuditLog,
  type Setting,
  type InsertSetting,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;

  // Roles
  getRole(id: string): Promise<Role | undefined>;
  getAllRoles(): Promise<Role[]>;
  createRole(role: InsertRole): Promise<Role>;
  updateRole(id: string, role: Partial<InsertRole>): Promise<Role>;
  deleteRole(id: string): Promise<void>;

  // Permissions
  getPermissionsByRole(roleId: string): Promise<Permission[]>;
  getAllPermissions(): Promise<Permission[]>;
  createPermission(permission: InsertPermission): Promise<Permission>;
  deletePermission(id: string): Promise<void>;

  // Oracle Connection
  getOracleConnection(): Promise<OracleConnection | undefined>;
  createOrUpdateOracleConnection(connection: InsertOracleConnection): Promise<OracleConnection>;

  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;

  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  getAllSettings(): Promise<Setting[]>;
  setSetting(key: string, value: string): Promise<Setting>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private roles: Map<string, Role>;
  private permissions: Map<string, Permission>;
  private oracleConnection: OracleConnection | null;
  private auditLogs: Map<string, AuditLog>;
  private settings: Map<string, Setting>;

  constructor() {
    this.users = new Map();
    this.roles = new Map();
    this.permissions = new Map();
    this.oracleConnection = null;
    this.auditLogs = new Map();
    this.settings = new Map();

    this.initializeDefaults();
  }

  private async initializeDefaults() {
    const adminRole = await this.createRole({
      name: "Admin",
      description: "System administrator with full access",
    });

    const hashedPassword = await bcrypt.hash("admin", 10);
    await this.createUser({
      username: "admin",
      password: hashedPassword,
      roleId: adminRole.id,
      isActive: true,
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async getRole(id: string): Promise<Role | undefined> {
    return this.roles.get(id);
  }

  async getAllRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  async createRole(insertRole: InsertRole): Promise<Role> {
    const id = randomUUID();
    const role: Role = {
      ...insertRole,
      id,
      createdAt: new Date(),
    };
    this.roles.set(id, role);
    return role;
  }

  async updateRole(id: string, updates: Partial<InsertRole>): Promise<Role> {
    const role = this.roles.get(id);
    if (!role) throw new Error("Role not found");
    const updated = { ...role, ...updates };
    this.roles.set(id, updated);
    return updated;
  }

  async deleteRole(id: string): Promise<void> {
    this.roles.delete(id);
  }

  async getPermissionsByRole(roleId: string): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter((p) => p.roleId === roleId);
  }

  async getAllPermissions(): Promise<Permission[]> {
    return Array.from(this.permissions.values());
  }

  async createPermission(insertPermission: InsertPermission): Promise<Permission> {
    const id = randomUUID();
    const permission: Permission = {
      ...insertPermission,
      id,
      createdAt: new Date(),
    };
    this.permissions.set(id, permission);
    return permission;
  }

  async deletePermission(id: string): Promise<void> {
    this.permissions.delete(id);
  }

  async getOracleConnection(): Promise<OracleConnection | undefined> {
    return this.oracleConnection || undefined;
  }

  async createOrUpdateOracleConnection(insertConnection: InsertOracleConnection): Promise<OracleConnection> {
    const id = this.oracleConnection?.id || randomUUID();
    const connection: OracleConnection = {
      ...insertConnection,
      id,
      isActive: true,
      lastTested: null,
      createdAt: this.oracleConnection?.createdAt || new Date(),
    };
    this.oracleConnection = connection;
    return connection;
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const log: AuditLog = {
      ...insertLog,
      id,
      executedAt: new Date(),
    };
    this.auditLogs.set(id, log);
    return log;
  }

  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    const logs = Array.from(this.auditLogs.values());
    return logs
      .sort((a, b) => (b.executedAt?.getTime() || 0) - (a.executedAt?.getTime() || 0))
      .slice(0, limit);
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    return this.settings.get(key);
  }

  async getAllSettings(): Promise<Setting[]> {
    return Array.from(this.settings.values());
  }

  async setSetting(key: string, value: string): Promise<Setting> {
    const existing = this.settings.get(key);
    const setting: Setting = {
      id: existing?.id || randomUUID(),
      key,
      value,
      updatedAt: new Date(),
    };
    this.settings.set(key, setting);
    return setting;
  }
}

export const storage = new MemStorage();
