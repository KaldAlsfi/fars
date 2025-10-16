import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Users as UsersIcon, Shield, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Checkbox } from "@/components/ui/checkbox";

export default function Users() {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const { toast } = useToast();

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/users"],
  });

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ["/api/roles"],
  });

  const { data: permissions } = useQuery({
    queryKey: ["/api/permissions"],
  });

  const { data: views } = useQuery({
    queryKey: ["/api/views"],
  });

  const { data: procedures } = useQuery({
    queryKey: ["/api/procedures"],
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/users", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "User created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setIsCreateUserOpen(false);
    },
  });

  const createRoleMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/roles", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Role created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      setIsCreateRoleOpen(false);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("PATCH", `/api/users/${data.id}`, data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "User updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "User deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setSelectedUser(null);
    },
  });

  const updatePermissionMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/permissions", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Permissions updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/permissions"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Users & Roles</h1>
          <p className="text-muted-foreground mt-2">Manage user accounts, roles, and permissions</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isCreateRoleOpen} onOpenChange={setIsCreateRoleOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-create-role">
                <Shield className="h-4 w-4 mr-2" />
                New Role
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Role</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  createRoleMutation.mutate({
                    name: formData.get("name"),
                    description: formData.get("description"),
                  });
                }}
              >
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="role-name">Role Name</Label>
                    <Input id="role-name" name="name" required data-testid="input-role-name" />
                  </div>
                  <div>
                    <Label htmlFor="role-description">Description</Label>
                    <Input id="role-description" name="description" data-testid="input-role-description" />
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={createRoleMutation.isPending} data-testid="button-submit-role">
                    Create Role
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-user">
                <UserPlus className="h-4 w-4 mr-2" />
                New User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New User</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  createUserMutation.mutate({
                    username: formData.get("username"),
                    password: formData.get("password"),
                    roleId: formData.get("roleId"),
                    isActive: true,
                  });
                }}
              >
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" name="username" required data-testid="input-username" />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" name="password" type="password" required data-testid="input-password" />
                  </div>
                  <div>
                    <Label htmlFor="roleId">Role</Label>
                    <Select name="roleId" required>
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles?.map((role: any) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={createUserMutation.isPending} data-testid="button-submit-user">
                    Create User
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="roles" data-testid="tab-roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions" data-testid="tab-permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="p-6 lg:col-span-2">
              <h3 className="text-lg font-semibold mb-4">All Users</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-semibold uppercase text-xs">Username</TableHead>
                      <TableHead className="font-semibold uppercase text-xs">Role</TableHead>
                      <TableHead className="font-semibold uppercase text-xs">Status</TableHead>
                      <TableHead className="font-semibold uppercase text-xs">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersLoading ? (
                      <>
                        <TableRow>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        </TableRow>
                      </>
                    ) : users?.length > 0 ? (
                      users.map((user: any) => (
                        <TableRow
                          key={user.id}
                          className="hover-elevate cursor-pointer"
                          onClick={() => setSelectedUser(user)}
                          data-testid={`row-user-${user.id}`}
                        >
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{user.roleName || "No Role"}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.isActive ? "default" : "secondary"}>
                              {user.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUser(user);
                              }}
                              data-testid={`button-edit-${user.id}`}
                            >
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          <UsersIcon className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                          <p className="text-sm text-muted-foreground">No users found</p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <Card className="p-6">
              {selectedUser ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">User Details</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        deleteUserMutation.mutate(selectedUser.id)
                      }
                      data-testid="button-delete-user"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label>Username</Label>
                      <p className="text-sm font-medium mt-1">{selectedUser.username}</p>
                    </div>
                    <div>
                      <Label htmlFor="edit-role">Role</Label>
                      <Select
                        value={selectedUser.roleId || ""}
                        onValueChange={(roleId) => {
                          updateUserMutation.mutate({ ...selectedUser, roleId });
                        }}
                      >
                        <SelectTrigger id="edit-role" data-testid="select-edit-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles?.map((role: any) => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="user-active">Active Status</Label>
                      <Switch
                        id="user-active"
                        checked={selectedUser.isActive}
                        onCheckedChange={(isActive) => {
                          updateUserMutation.mutate({ ...selectedUser, isActive });
                        }}
                        data-testid="switch-user-active"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-sm text-muted-foreground">Select a user to view details</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="roles">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">All Roles</h3>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold uppercase text-xs">Role Name</TableHead>
                    <TableHead className="font-semibold uppercase text-xs">Description</TableHead>
                    <TableHead className="font-semibold uppercase text-xs">Users</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rolesLoading ? (
                    <TableRow>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    </TableRow>
                  ) : roles?.length > 0 ? (
                    roles.map((role: any) => (
                      <TableRow key={role.id} className="hover-elevate" data-testid={`row-role-${role.id}`}>
                        <TableCell className="font-medium">
                          <Badge>{role.name}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {role.description || "No description"}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {users?.filter((u: any) => u.roleId === role.id).length || 0}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No roles found</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Permission Matrix</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Configure which roles can access specific views and procedures
            </p>
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider text-muted-foreground">
                  View Access
                </h4>
                <div className="border rounded-lg p-4 space-y-3">
                  {views?.slice(0, 5).map((view: any) => (
                    <div key={view.viewName} className="flex items-center justify-between">
                      <span className="text-sm font-mono">{view.viewName}</span>
                      <div className="flex gap-4">
                        {roles?.map((role: any) => (
                          <div key={role.id} className="flex items-center gap-2">
                            <Checkbox
                              id={`view-${view.viewName}-${role.id}`}
                              checked={permissions?.some(
                                (p: any) =>
                                  p.roleId === role.id &&
                                  p.objectName === view.viewName &&
                                  p.permissionType === "VIEW"
                              )}
                              onCheckedChange={(checked) => {
                                updatePermissionMutation.mutate({
                                  roleId: role.id,
                                  objectName: view.viewName,
                                  permissionType: "VIEW",
                                  action: checked ? "grant" : "revoke",
                                });
                              }}
                              data-testid={`checkbox-view-${view.viewName}-${role.id}`}
                            />
                            <Label
                              htmlFor={`view-${view.viewName}-${role.id}`}
                              className="text-xs cursor-pointer"
                            >
                              {role.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-3 uppercase tracking-wider text-muted-foreground">
                  Procedure Access
                </h4>
                <div className="border rounded-lg p-4 space-y-3">
                  {procedures?.slice(0, 5).map((proc: any) => (
                    <div key={proc.procedureName} className="flex items-center justify-between">
                      <span className="text-sm font-mono">{proc.procedureName}</span>
                      <div className="flex gap-4">
                        {roles?.map((role: any) => (
                          <div key={role.id} className="flex items-center gap-2">
                            <Checkbox
                              id={`proc-${proc.procedureName}-${role.id}`}
                              checked={permissions?.some(
                                (p: any) =>
                                  p.roleId === role.id &&
                                  p.objectName === proc.procedureName &&
                                  p.permissionType === "PROCEDURE"
                              )}
                              onCheckedChange={(checked) => {
                                updatePermissionMutation.mutate({
                                  roleId: role.id,
                                  objectName: proc.procedureName,
                                  permissionType: "PROCEDURE",
                                  action: checked ? "grant" : "revoke",
                                });
                              }}
                              data-testid={`checkbox-proc-${proc.procedureName}-${role.id}`}
                            />
                            <Label
                              htmlFor={`proc-${proc.procedureName}-${role.id}`}
                              className="text-xs cursor-pointer"
                            >
                              {role.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
