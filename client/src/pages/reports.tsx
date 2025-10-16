import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Download, Filter, FileText, Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function Reports() {
  const [selectedView, setSelectedView] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterColumn, setFilterColumn] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [filterOperator, setFilterOperator] = useState("equals");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: views, isLoading: viewsLoading } = useQuery({
    queryKey: ["/api/views"],
  });

  const { data: viewData, isLoading: dataLoading } = useQuery({
    queryKey: ["/api/views", selectedView, { page: currentPage, pageSize, filterColumn, filterValue, filterOperator }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: String(pageSize),
        ...(filterColumn && { filterColumn }),
        ...(filterValue && { filterValue }),
        ...(filterOperator && { filterOperator }),
      });
      const response = await fetch(`/api/views/${selectedView}?${params}`);
      if (!response.ok) throw new Error("Failed to fetch view data");
      return response.json();
    },
    enabled: !!selectedView,
  });

  const handleExport = async (format: string) => {
    if (!selectedView || !viewData) return;

    try {
      const response = await fetch(`/api/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          viewName: selectedView,
          columns: viewData.columns,
          rows: viewData.rows,
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${selectedView}_${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-2">View and analyze Oracle database views</p>
        </div>
        {selectedView && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExport("csv")} data-testid="button-export-csv">
              <Download className="h-4 w-4 mr-2" />
              CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport("pdf")} data-testid="button-export-pdf">
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Views List */}
        <Card className="p-6 lg:col-span-1">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-3">Available Views</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search views..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-views"
                />
              </div>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {viewsLoading ? (
                <>
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </>
              ) : views?.length > 0 ? (
                views
                  .filter((view: any) =>
                    view.viewName.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((view: any) => (
                    <button
                      key={view.viewName}
                      onClick={() => setSelectedView(view.viewName)}
                      className={`w-full text-left p-3 rounded-md hover-elevate flex items-center gap-2 ${
                        selectedView === view.viewName ? "bg-primary/10" : ""
                      }`}
                      data-testid={`button-view-${view.viewName}`}
                    >
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-mono truncate">{view.viewName}</span>
                    </button>
                  ))
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No views available</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Data Table */}
        <Card className="p-6 lg:col-span-3">
          {!selectedView ? (
            <div className="flex items-center justify-center h-[600px]">
              <div className="text-center">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select a View</h3>
                <p className="text-sm text-muted-foreground">Choose a view from the list to display data</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold font-mono">{selectedView}</h3>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" data-testid="button-add-filter">
                      <Filter className="h-4 w-4 mr-2" />
                      Add Filter
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Filter</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Column</Label>
                        <Select value={filterColumn} onValueChange={setFilterColumn}>
                          <SelectTrigger data-testid="select-filter-column">
                            <SelectValue placeholder="Select column" />
                          </SelectTrigger>
                          <SelectContent>
                            {viewData?.columns?.map((col: string) => (
                              <SelectItem key={col} value={col}>{col}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Operator</Label>
                        <Select value={filterOperator} onValueChange={setFilterOperator}>
                          <SelectTrigger data-testid="select-filter-operator">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="equals">Equals</SelectItem>
                            <SelectItem value="contains">Contains</SelectItem>
                            <SelectItem value="gt">Greater Than</SelectItem>
                            <SelectItem value="lt">Less Than</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Value</Label>
                        <Input
                          value={filterValue}
                          onChange={(e) => setFilterValue(e.target.value)}
                          placeholder="Enter value"
                          data-testid="input-filter-value"
                        />
                      </div>
                      <Button className="w-full" data-testid="button-apply-filter">Apply Filter</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {filterColumn && (
                <div className="flex gap-2">
                  <Badge variant="secondary" className="gap-2">
                    {filterColumn} {filterOperator} "{filterValue}"
                    <button onClick={() => { setFilterColumn(""); setFilterValue(""); }} className="ml-1">×</button>
                  </Badge>
                </div>
              )}

              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {dataLoading ? (
                          <TableHead><Skeleton className="h-4 w-24" /></TableHead>
                        ) : (
                          viewData?.columns?.map((col: string) => (
                            <TableHead key={col} className="font-semibold uppercase text-xs tracking-wider">
                              {col}
                            </TableHead>
                          ))
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dataLoading ? (
                        <>
                          <TableRow>
                            {[...Array(5)].map((_, i) => (
                              <TableCell key={i}><Skeleton className="h-4 w-full" /></TableCell>
                            ))}
                          </TableRow>
                          <TableRow>
                            {[...Array(5)].map((_, i) => (
                              <TableCell key={i}><Skeleton className="h-4 w-full" /></TableCell>
                            ))}
                          </TableRow>
                        </>
                      ) : viewData?.rows?.length > 0 ? (
                        viewData.rows.map((row: any, idx: number) => (
                          <TableRow key={idx} className="hover-elevate" data-testid={`row-${idx}`}>
                            {viewData.columns.map((col: string) => (
                              <TableCell key={col} className="text-sm">{row[col]}</TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={viewData?.columns?.length || 1} className="text-center py-8">
                            <p className="text-sm text-muted-foreground">No data available</p>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Rows per page:</span>
                  <Select value={String(pageSize)} onValueChange={(val) => setPageSize(Number(val))}>
                    <SelectTrigger className="w-20" data-testid="select-page-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    data-testid="button-prev-page"
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground" data-testid="text-page-info">
                    Page {currentPage}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={!viewData?.rows || viewData.rows.length < pageSize}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
