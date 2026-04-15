import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, type InquiryRecord } from "@/lib/api";
import { toast } from "sonner";

const STATUS_OPTIONS = ["new", "reviewing", "contacted", "quoted", "resolved", "closed"] as const;

export default function InquiriesPage() {
  const queryClient = useQueryClient();
  const [draftStatuses, setDraftStatuses] = useState<Record<string, InquiryRecord["status"]>>({});

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: adminApi.inquiries,
    refetchInterval: 15 * 1000,
    refetchIntervalInBackground: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: typeof STATUS_OPTIONS[number] }) =>
      adminApi.updateInquiryStatus(id, status),
    onSuccess: (_, { id, status }) => {
      toast.success(`Inquiry marked as ${status}.`);
      setDraftStatuses((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to update inquiry."),
  });

  const inquiries = data?.inquiries || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Inquiries</h1>
        <p className="text-muted-foreground text-sm mt-1">Track public contact messages, sourcing requests, and China travel assistance leads.</p>
      </div>

      {isLoading && (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">Loading customer inquiries...</CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-destructive/30">
          <CardContent className="py-6 text-sm text-destructive">Unable to load inquiries right now.</CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Subject / Context</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inquiries.length ? (
                inquiries.map((inquiry) => {
                  const selectedStatus = draftStatuses[inquiry.id] || inquiry.status;
                  const hasPendingChange = selectedStatus !== inquiry.status;

                  return (
                    <TableRow key={inquiry.id}>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">{inquiry.kind}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{inquiry.name}</p>
                          {inquiry.phone && <p className="text-xs text-muted-foreground mt-1">{inquiry.phone}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{inquiry.subject || "No subject provided"}</p>
                          {inquiry.productInterest && (
                            <p className="text-xs text-muted-foreground">Product: {inquiry.productInterest}</p>
                          )}
                          {inquiry.destination && (
                            <p className="text-xs text-muted-foreground">
                              Destination: {inquiry.destination}{inquiry.travelDates ? ` · ${inquiry.travelDates}` : ""}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[280px] text-sm text-muted-foreground">{inquiry.message}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{inquiry.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            inquiry.status === "resolved" || inquiry.status === "closed"
                              ? "default"
                              : inquiry.status === "quoted" || inquiry.status === "contacted"
                                ? "secondary"
                                : "outline"
                          }
                          className="capitalize"
                        >
                          {inquiry.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(inquiry.createdAt).toLocaleDateString("en-KE", { dateStyle: "medium" })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <select
                            value={selectedStatus}
                            onChange={(event) =>
                              setDraftStatuses((prev) => ({
                                ...prev,
                                [inquiry.id]: event.target.value as InquiryRecord["status"],
                              }))
                            }
                            className="h-8 rounded-md border border-border bg-background px-2 text-xs capitalize"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-3 text-xs"
                            disabled={!hasPendingChange || updateMutation.isPending}
                            onClick={() => updateMutation.mutate({ id: inquiry.id, status: selectedStatus as typeof STATUS_OPTIONS[number] })}
                          >
                            Save
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    No inquiries have been submitted yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
