import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import {
  insertUserSchema,
  insertRoleSchema,
  insertPermissionSchema,
  insertOracleConnectionSchema,
  insertAuditLogSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ success: true, user: { id: user.id, username: user.username } });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Stats for Dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const auditLogs = await storage.getAuditLogs(10);

      // Mock Oracle stats - in real implementation would query Oracle
      const stats = {
        viewCount: 12,
        procedureCount: 8,
        activeUserCount: users.filter((u) => u.isActive).length,
        recentExecutions: auditLogs.length,
        recentActivity: auditLogs.map((log) => ({
          id: log.id,
          action: log.action,
          objectName: log.objectName,
          timestamp: log.executedAt?.toISOString(),
        })),
      };

      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Oracle Connection Status
  app.get("/api/connection/status", async (req, res) => {
    try {
      const connection = await storage.getOracleConnection();
      res.json({
        isConnected: !!connection,
        host: connection?.host,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get Oracle Connection Config
  app.get("/api/connection", async (req, res) => {
    try {
      const connection = await storage.getOracleConnection();
      res.json(connection || null);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Save Oracle Connection
  app.post("/api/connection", async (req, res) => {
    try {
      const validated = insertOracleConnectionSchema.parse(req.body);
      const connection = await storage.createOrUpdateOracleConnection(validated);
      res.json(connection);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Test Oracle Connection
  app.post("/api/connection/test", async (req, res) => {
    try {
      const validated = insertOracleConnectionSchema.parse(req.body);

      // Mock connection test - real implementation would use oracledb
      // For now, simulate success if credentials are provided
      if (validated.host && validated.username && validated.password) {
        res.json({
          success: true,
          message: "Connection successful",
          viewCount: 12,
          procedureCount: 8,
        });
      } else {
        res.json({
          success: false,
          message: "Invalid connection parameters",
        });
      }
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  // Get Oracle Views (Mock data for MVP)
  app.get("/api/views", async (req, res) => {
    try {
      // Mock views - real implementation would query Oracle
      const views = [
        { viewName: "EMPLOYEE_DETAILS" },
        { viewName: "SALES_SUMMARY" },
        { viewName: "INVENTORY_STATUS" },
        { viewName: "CUSTOMER_ORDERS" },
        { viewName: "FINANCIAL_REPORTS" },
        { viewName: "DEPARTMENT_METRICS" },
        { viewName: "PRODUCT_CATALOG" },
        { viewName: "SUPPLIER_INFORMATION" },
      ];
      res.json(views);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get View Data
  app.get("/api/views/:viewName", async (req, res) => {
    try {
      const { viewName } = req.params;
      const { page = 1, pageSize = 10, filterColumn, filterValue, filterOperator } = req.query;

      // Mock data - real implementation would query Oracle view
      const mockColumns = ["ID", "NAME", "DEPARTMENT", "SALARY", "HIRE_DATE"];
      const mockRows = Array.from({ length: Number(pageSize) }, (_, i) => ({
        ID: (Number(page) - 1) * Number(pageSize) + i + 1,
        NAME: `Employee ${(Number(page) - 1) * Number(pageSize) + i + 1}`,
        DEPARTMENT: ["Sales", "Engineering", "Marketing", "HR"][i % 4],
        SALARY: 50000 + Math.floor(Math.random() * 50000),
        HIRE_DATE: new Date(2020 + (i % 4), i % 12, 1).toISOString().split("T")[0],
      }));

      res.json({
        columns: mockColumns,
        rows: mockRows,
        totalCount: 100,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get Oracle Procedures (Mock data for MVP)
  app.get("/api/procedures", async (req, res) => {
    try {
      // Mock procedures - real implementation would query Oracle
      const procedures = [
        { procedureName: "UPDATE_EMPLOYEE_SALARY" },
        { procedureName: "PROCESS_ORDER" },
        { procedureName: "GENERATE_INVOICE" },
        { procedureName: "CALCULATE_COMMISSION" },
        { procedureName: "ARCHIVE_OLD_RECORDS" },
      ];
      res.json(procedures);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get Procedure Details
  app.get("/api/procedures/:procedureName", async (req, res) => {
    try {
      const { procedureName } = req.params;

      // Mock parameters - real implementation would query Oracle
      const mockParameters = [
        { argumentName: "emp_id", dataType: "NUMBER", inOut: "IN" },
        { argumentName: "new_salary", dataType: "NUMBER", inOut: "IN" },
        { argumentName: "effective_date", dataType: "DATE", inOut: "IN" },
      ];

      res.json({
        procedureName,
        parameters: mockParameters,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Execute Procedure
  app.post("/api/procedures/execute", async (req, res) => {
    try {
      const { procedureName, parameters } = req.body;

      // Log execution
      await storage.createAuditLog({
        userId: "admin-id", // In real app, get from session
        action: "EXECUTE_PROCEDURE",
        objectType: "PROCEDURE",
        objectName: procedureName,
        parameters: JSON.stringify(parameters),
        resultStatus: "SUCCESS",
        errorMessage: null,
      });

      // Mock execution - real implementation would call Oracle procedure
      res.json({
        success: true,
        message: "Procedure executed successfully",
        result: {
          rowsAffected: 1,
        },
      });
    } catch (error: any) {
      await storage.createAuditLog({
        userId: "admin-id",
        action: "EXECUTE_PROCEDURE",
        objectType: "PROCEDURE",
        objectName: req.body.procedureName,
        parameters: JSON.stringify(req.body.parameters),
        resultStatus: "ERROR",
        errorMessage: error.message,
      });

      res.status(500).json({ message: error.message });
    }
  });

  // Execution History
  app.get("/api/execution-history", async (req, res) => {
    try {
      const logs = await storage.getAuditLogs(50);
      const history = logs.map((log) => ({
        id: log.id,
        objectName: log.objectName,
        username: "admin", // In real app, join with user table
        resultStatus: log.resultStatus,
        executedAt: log.executedAt,
      }));
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Users CRUD
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const roles = await storage.getAllRoles();

      const usersWithRoles = users.map((user) => {
        const role = roles.find((r) => r.id === user.roleId);
        return {
          ...user,
          roleName: role?.name,
          password: undefined, // Don't send password to client
        };
      });

      res.json(usersWithRoles);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const { password, ...rest } = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await storage.createUser({
        ...rest,
        password: hashedPassword,
      });

      res.json({ ...user, password: undefined });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }

      const user = await storage.updateUser(id, updates);
      res.json({ ...user, password: undefined });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteUser(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Roles CRUD
  app.get("/api/roles", async (req, res) => {
    try {
      const roles = await storage.getAllRoles();
      res.json(roles);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/roles", async (req, res) => {
    try {
      const validated = insertRoleSchema.parse(req.body);
      const role = await storage.createRole(validated);
      res.json(role);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Permissions
  app.get("/api/permissions", async (req, res) => {
    try {
      const permissions = await storage.getAllPermissions();
      res.json(permissions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/permissions", async (req, res) => {
    try {
      const { roleId, objectName, permissionType, action } = req.body;

      if (action === "grant") {
        const permission = await storage.createPermission({
          roleId,
          objectName,
          permissionType,
        });
        res.json(permission);
      } else if (action === "revoke") {
        const permissions = await storage.getAllPermissions();
        const toDelete = permissions.find(
          (p) =>
            p.roleId === roleId &&
            p.objectName === objectName &&
            p.permissionType === permissionType
        );
        if (toDelete) {
          await storage.deletePermission(toDelete.id);
        }
        res.json({ success: true });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      const settingsObj = settings.reduce((acc, s) => {
        acc[s.key] = s.value;
        return acc;
      }, {} as Record<string, string>);
      res.json(settingsObj);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const updates = req.body;
      const results = [];

      for (const [key, value] of Object.entries(updates)) {
        if (typeof value === "string") {
          const setting = await storage.setSetting(key, value);
          results.push(setting);
        }
      }

      res.json({ success: true, settings: results });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Export Routes
  app.post("/api/export/csv", async (req, res) => {
    try {
      const { viewName, columns, rows } = req.body;

      // Generate CSV content
      const csvHeader = columns.join(",");
      const csvRows = rows.map((row: any) =>
        columns.map((col: string) => `"${row[col] || ""}"`).join(",")
      );
      const csvContent = [csvHeader, ...csvRows].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${viewName}_${Date.now()}.csv"`);
      res.send(csvContent);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/pdf", async (req, res) => {
    try {
      const { viewName, columns, rows } = req.body;

      // Simple PDF generation (mock) - in production, use pdfkit or similar
      const htmlContent = `
        <html>
          <head>
            <title>${viewName} Report</title>
            <style>
              body { font-family: Arial, sans-serif; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #4A90E2; color: white; }
            </style>
          </head>
          <body>
            <h1>${viewName}</h1>
            <p>Generated: ${new Date().toLocaleString()}</p>
            <table>
              <thead>
                <tr>${columns.map((col: string) => `<th>${col}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${rows.map((row: any) => `
                  <tr>${columns.map((col: string) => `<td>${row[col] || ""}</td>`).join("")}</tr>
                `).join("")}
              </tbody>
            </table>
          </body>
        </html>
      `;

      res.setHeader("Content-Type", "text/html");
      res.setHeader("Content-Disposition", `attachment; filename="${viewName}_${Date.now()}.html"`);
      res.send(htmlContent);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
