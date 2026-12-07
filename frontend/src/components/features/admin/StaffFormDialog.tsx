import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/states";
import { useCreateStaff } from "@/hooks/useAdmin";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "@/stores/toastStore";

const staffSchema = z.object({
  full_name: z.string().trim().min(1, "Enter a name.").max(100),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(100),
  role: z.enum(["worker", "admin"]),
});
type StaffValues = z.infer<typeof staffSchema>;

export default function StaffFormDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateStaff();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: { role: "worker" },
  });

  const onSubmit = (values: StaffValues) =>
    create.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Created ${user.role} account for ${user.full_name}`);
        onClose();
      },
    });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add staff account</DialogTitle>
          <DialogDescription>
            Workers run the order board; admins also manage the menu and accounts.
          </DialogDescription>
        </DialogHeader>
        <form id="staff-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <FormField id="staff-name" label="Full name" error={errors.full_name?.message}>
            {(aria) => <Input {...aria} {...register("full_name")} />}
          </FormField>
          <FormField id="staff-email" label="Email" error={errors.email?.message}>
            {(aria) => <Input type="email" {...aria} {...register("email")} />}
          </FormField>
          <FormField
            id="staff-password"
            label="Temporary password"
            hint="They can change it from their profile."
            error={errors.password?.message}
          >
            {(aria) => (
              <Input
                type="password"
                autoComplete="new-password"
                {...aria}
                {...register("password")}
              />
            )}
          </FormField>
          <FormField id="staff-role" label="Role" error={errors.role?.message}>
            {(aria) => (
              <NativeSelect {...aria} {...register("role")}>
                <option value="worker">Worker</option>
                <option value="admin">Admin</option>
              </NativeSelect>
            )}
          </FormField>
          {create.isError && (
            <p role="alert" className="text-destructive text-sm">
              {getErrorMessage(create.error)}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="staff-form" disabled={create.isPending}>
            {create.isPending && <Spinner />}
            Create account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
