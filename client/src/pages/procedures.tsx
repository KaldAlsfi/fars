import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Play, Database, History } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

export default function Procedures() {
  const [selectedProcedure, setSelectedProcedure] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const { data: procedures, isLoading: proceduresLoading } = useQuery({
    queryKey: ["/api/procedures"],
  });

  const { data: procedureDetails, isLoading: detailsLoading } = useQuery({
    queryKey: ["/api/procedures", selectedProcedure],
    queryFn: async () => {
      const response = await fetch(`/api/procedures/${selectedProcedure}`);
      if (!response.ok) throw new Error("Failed to fetch procedure details");
      return response.json();
    },
    enabled: !!selectedProcedure,
  });

  const { data: executionHistory } = useQuery({
    queryKey: ["/api/execution-history"],
  });

  const executeMutation = useMutation({
    mutationFn: async (data: { procedureName: string; parameters: Record<string, string> }) => {
      return await apiRequest("POST", "/api/procedures/execute", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Procedure executed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/execution-history"] });
      setParamValues({});
    },
    onError: (error: any) => {
      toast({
        title: "Execution Failed",
        description: error.message || "Failed to execute procedure",
        variant: "destructive",
      });
    },
  });

  const handleExecute = () => {
    if (!selectedProcedure) return;
    executeMutation.mutate({
      procedureName: selectedProcedure,
      parameters: paramValues,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Stored Procedures</h1>
        <p className="text-muted-foreground mt-2">Execute Oracle stored procedures with dynamic parameters</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Procedures List */}
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-3">Available Procedures</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search procedures..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-procedures"
                />
              </div>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {proceduresLoading ? (
                <>
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </>
              ) : procedures?.length > 0 ? (
                procedures
                  .filter((proc: any) =>
                    proc.procedureName.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((proc: any) => (
                    <button
                      key={proc.procedureName}
                      onClick={() => {
                        setSelectedProcedure(proc.procedureName);
                        setParamValues({});
                      }}
                      className={`w-full text-left p-3 rounded-md hover-elevate flex items-center gap-2 ${
                        selectedProcedure === proc.procedureName ? "bg-primary/10" : ""
                      }`}
                      data-testid={`button-procedure-${proc.procedureName}`}
                    >
                      <Database className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-mono truncate">{proc.procedureName}</span>
                    </button>
                  ))
              ) : (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No procedures available</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Execution Panel */}
        <Card className="p-6 lg:col-span-2">
          {!selectedProcedure ? (
            <div className="flex items-center justify-center h-[600px]">
              <div className="text-center">
                <Database className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select a Procedure</h3>
                <p className="text-sm text-muted-foreground">Choose a procedure to execute with parameters</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold font-mono mb-1">{selectedProcedure}</h3>
                <p className="text-sm text-muted-foreground">Configure parameters and execute</p>
              </div>

              {detailsLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : procedureDetails?.parameters?.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Parameters</h4>
                  {procedureDetails.parameters.map((param: any) => (
                    <div key={param.argumentName} className="space-y-2">
                      <Label htmlFor={param.argumentName}>
                        {param.argumentName}
                        <span className="ml-2 text-xs font-mono text-muted-foreground">({param.dataType})</span>
                      </Label>
                      <Input
                        id={param.argumentName}
                        value={paramValues[param.argumentName] || ""}
                        onChange={(e) =>
                          setParamValues({ ...paramValues, [param.argumentName]: e.target.value })
                        }
                        placeholder={`Enter ${param.dataType.toLowerCase()} value`}
                        data-testid={`input-param-${param.argumentName}`}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No input parameters required</p>
              )}

              <Button
                onClick={handleExecute}
                disabled={executeMutation.isPending}
                className="w-full"
                data-testid="button-execute-procedure"
              >
                <Play className="h-4 w-4 mr-2" />
                {executeMutation.isPending ? "Executing..." : "Execute Procedure"}
              </Button>

              {/* Execution History */}
              <Collapsible>
                <CollapsibleTrigger className="flex items-center gap-2 text-sm font-semibold w-full hover-elevate p-2 rounded-md" data-testid="button-toggle-history">
                  <ChevronDown className="h-4 w-4" />
                  Execution History
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4">
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="font-semibold uppercase text-xs">Timestamp</TableHead>
                          <TableHead className="font-semibold uppercase text-xs">User</TableHead>
                          <TableHead className="font-semibold uppercase text-xs">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {executionHistory?.filter((h: any) => h.objectName === selectedProcedure)?.length > 0 ? (
                          executionHistory
                            .filter((h: any) => h.objectName === selectedProcedure)
                            .slice(0, 5)
                            .map((history: any) => (
                              <TableRow key={history.id} className="hover-elevate">
                                <TableCell className="text-sm">{new Date(history.executedAt).toLocaleString()}</TableCell>
                                <TableCell className="text-sm">{history.username}</TableCell>
                                <TableCell>
                                  <span
                                    className={`text-xs font-medium ${
                                      history.resultStatus === "SUCCESS" ? "text-chart-2" : "text-destructive"
                                    }`}
                                  >
                                    {history.resultStatus}
                                  </span>
                                </TableCell>
                              </TableRow>
                            ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center py-4">
                              <p className="text-sm text-muted-foreground">No execution history</p>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
