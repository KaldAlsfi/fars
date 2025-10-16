import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Database, Upload, CheckCircle, XCircle, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";

export default function Settings() {
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<any>(null);
  const { toast } = useToast();

  const { data: connection, isLoading: connectionLoading } = useQuery({
    queryKey: ["/api/connection"],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/settings"],
  });

  const updateConnectionMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/connection", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Connection settings saved" });
      queryClient.invalidateQueries({ queryKey: ["/api/connection"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save connection",
        variant: "destructive",
      });
    },
  });

  const testConnectionMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/connection/test", data);
    },
    onSuccess: (result) => {
      setConnectionResult(result);
      if (result.success) {
        toast({ title: "Success", description: "Connection test successful" });
      } else {
        toast({
          title: "Connection Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Settings updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  const handleTestConnection = (formData: FormData) => {
    testConnectionMutation.mutate({
      host: formData.get("host"),
      port: formData.get("port"),
      serviceName: formData.get("serviceName"),
      username: formData.get("username"),
      password: formData.get("password"),
    });
  };

  const handleSaveConnection = (formData: FormData) => {
    updateConnectionMutation.mutate({
      host: formData.get("host"),
      port: formData.get("port"),
      serviceName: formData.get("serviceName"),
      username: formData.get("username"),
      password: formData.get("password"),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Configure Oracle connection and customize reports</p>
      </div>

      <Tabs defaultValue="connection" className="space-y-6">
        <TabsList>
          <TabsTrigger value="connection" data-testid="tab-connection">Database Connection</TabsTrigger>
          <TabsTrigger value="branding" data-testid="tab-branding">Report Branding</TabsTrigger>
          <TabsTrigger value="export" data-testid="tab-export">Export Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="connection">
          <Card className="p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Oracle Database Configuration</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure connection to your Oracle database instance
                </p>
              </div>

              {connectionResult && (
                <div
                  className={`p-4 rounded-lg border ${
                    connectionResult.success
                      ? "bg-chart-2/10 border-chart-2"
                      : "bg-destructive/10 border-destructive"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {connectionResult.success ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{connectionResult.message}</p>
                      {connectionResult.success && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {connectionResult.viewCount} views, {connectionResult.procedureCount} procedures
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleSaveConnection(formData);
                }}
              >
                {connectionLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="host">Host / IP Address</Label>
                        <Input
                          id="host"
                          name="host"
                          defaultValue={connection?.host}
                          placeholder="localhost"
                          required
                          data-testid="input-host"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="port">Port</Label>
                        <Input
                          id="port"
                          name="port"
                          defaultValue={connection?.port || "1521"}
                          placeholder="1521"
                          required
                          data-testid="input-port"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serviceName">Service Name / SID</Label>
                      <Input
                        id="serviceName"
                        name="serviceName"
                        defaultValue={connection?.serviceName}
                        placeholder="ORCL"
                        required
                        data-testid="input-service-name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        name="username"
                        defaultValue={connection?.username}
                        placeholder="system"
                        required
                        data-testid="input-username"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        defaultValue={connection?.password}
                        placeholder="••••••••"
                        required
                        data-testid="input-password"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={(e) => {
                          const form = e.currentTarget.closest("form");
                          if (form) {
                            handleTestConnection(new FormData(form));
                          }
                        }}
                        disabled={testConnectionMutation.isPending}
                        data-testid="button-test-connection"
                      >
                        <Database className="h-4 w-4 mr-2" />
                        {testConnectionMutation.isPending ? "Testing..." : "Test Connection"}
                      </Button>
                      <Button
                        type="submit"
                        disabled={updateConnectionMutation.isPending}
                        data-testid="button-save-connection"
                      >
                        Save Configuration
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="branding">
          <Card className="p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Report Branding</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Customize header and footer for exported reports
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  updateSettingsMutation.mutate({
                    headerText: formData.get("headerText"),
                    footerText: formData.get("footerText"),
                  });
                }}
              >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="headerLogo">Header Logo</Label>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate cursor-pointer">
                      <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG up to 500KB</p>
                      <input
                        type="file"
                        id="headerLogo"
                        className="hidden"
                        accept="image/*"
                        data-testid="input-header-logo"
                      />
                    </div>
                    {settings?.headerLogoUrl && (
                      <div className="mt-2 p-2 border rounded-lg">
                        <img
                          src={settings.headerLogoUrl}
                          alt="Header logo preview"
                          className="h-16 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="headerText">Header Text</Label>
                    <Input
                      id="headerText"
                      name="headerText"
                      defaultValue={settings?.headerText || "Oracle Reporting Platform"}
                      placeholder="Report title text"
                      data-testid="input-header-text"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="footerText">Footer Text</Label>
                    <Textarea
                      id="footerText"
                      name="footerText"
                      defaultValue={settings?.footerText || "Confidential - Internal Use Only"}
                      placeholder="Footer text or disclaimer"
                      rows={3}
                      data-testid="input-footer-text"
                    />
                  </div>

                  <Button type="submit" disabled={updateSettingsMutation.isPending} data-testid="button-save-branding">
                    Save Branding
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="export">
          <Card className="p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Export Settings</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure default export options and formats
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  updateSettingsMutation.mutate({
                    defaultPageSize: formData.get("defaultPageSize"),
                    paperSize: formData.get("paperSize"),
                    includeTimestamp: formData.get("includeTimestamp") === "on",
                  });
                }}
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="defaultPageSize">Default Page Size</Label>
                    <Input
                      id="defaultPageSize"
                      name="defaultPageSize"
                      type="number"
                      defaultValue={settings?.defaultPageSize || 25}
                      min="10"
                      max="1000"
                      data-testid="input-page-size"
                    />
                    <p className="text-xs text-muted-foreground">
                      Number of rows per page in reports
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paperSize">Paper Size (PDF)</Label>
                    <Input
                      id="paperSize"
                      name="paperSize"
                      defaultValue={settings?.paperSize || "A4"}
                      placeholder="A4, Letter, Legal"
                      data-testid="input-paper-size"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="includeTimestamp"
                      name="includeTimestamp"
                      defaultChecked={settings?.includeTimestamp !== false}
                      className="rounded border-input"
                      data-testid="checkbox-timestamp"
                    />
                    <Label htmlFor="includeTimestamp" className="cursor-pointer">
                      Include timestamp in exported files
                    </Label>
                  </div>

                  <Button type="submit" disabled={updateSettingsMutation.isPending} data-testid="button-save-export">
                    Save Export Settings
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
