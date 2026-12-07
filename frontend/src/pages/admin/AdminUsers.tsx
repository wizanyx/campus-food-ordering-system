import { UserPlus } from "lucide-react";
import { useState } from "react";

import StaffFormDialog from "@/components/features/admin/StaffFormDialog";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useUpdateUser, useUsers } from "@/hooks/useAdmin";
import { getErrorMessage } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "@/stores/toastStore";
import type { User, UserRole } from "@/types/api";

const ROLE_STYLES: Record<UserRole, string> = {
  student: "bg-sky-100 text-sky-900",
  worker: "bg-amber-100 text-amber-900",
  admin: "bg-violet-100 text-violet-900",
};

export default function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [showCreate, setShowCreate] = useState(false);
  const users = useUsers(roleFilter || undefined);
  const update = useUpdateUser();
  const currentUserId = useAuthStore((s) => s.user?.id);

  const toggleActive = (user: User) =>
    update.mutate(
      { id: user.id, is_active: !user.is_active },
      {
        onSuccess: (u) =>
          toast.success(`${u.full_name} ${u.is_active ? "reactivated" : "deactivated"}`),
        onError: (err) => toast.error("Update failed", getErrorMessage(err)),
      },
    );

  return (
    <section aria-labelledby="users-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="users-heading" className="text-lg font-semibold">
          Users
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-1.5">
            <label htmlFor="role-filter" className="text-sm font-medium">
              Show
            </label>
            <NativeSelect
              id="role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as UserRole | "")}
              className="w-40 bg-white"
            >
              <option value="">Everyone</option>
              <option value="student">Students</option>
              <option value="worker">Workers</option>
              <option value="admin">Admins</option>
            </NativeSelect>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <UserPlus aria-hidden="true" />
            Add staff
          </Button>
        </div>
      </div>

      {users.isLoading ? (
        <LoadingState label="Loading users…" />
      ) : users.error ? (
        <ErrorState error={users.error} onRetry={() => void users.refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">User accounts</caption>
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Role
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Joined
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.data?.map((user) => (
                <tr key={user.id}>
                  <th scope="row" className="px-4 py-3 font-medium text-slate-900">
                    {user.full_name}
                    <span className="block text-xs font-normal text-slate-600">{user.email}</span>
                  </th>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold capitalize",
                        ROLE_STYLES[user.role],
                      )}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{formatDateTime(user.created_at)}</td>
                  <td className="px-4 py-3">
                    {user.is_active ? (
                      <span className="text-emerald-800">Active</span>
                    ) : (
                      <span className="text-red-800">Deactivated</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {user.id === currentUserId ? (
                      <span className="text-xs text-slate-600">You</span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleActive(user)}
                        disabled={update.isPending}
                        aria-label={`${user.is_active ? "Deactivate" : "Reactivate"} ${user.full_name}`}
                      >
                        {user.is_active ? "Deactivate" : "Reactivate"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && <StaffFormDialog onClose={() => setShowCreate(false)} />}
    </section>
  );
}
