import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/states";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "@/stores/toastStore";
import type { User } from "@/types/api";

const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Enter your name.").max(100),
  phone_number: z
    .string()
    .transform((v) => v.replace(/[\s().-]/g, ""))
    .pipe(z.string().regex(/^(\+?1?\d{9,15})?$/, "Enter a valid phone number.")),
  email_updates: z.boolean(),
  sms_updates: z.boolean(),
});
type ProfileInput = z.input<typeof profileSchema>;
type ProfileValues = z.output<typeof profileSchema>;

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password."),
    new_password: z.string().min(8, "Use at least 8 characters.").max(100),
    confirm: z.string(),
  })
  .refine((v) => v.new_password === v.confirm, {
    message: "Passwords don't match.",
    path: ["confirm"],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

const ROLE_LABELS = { student: "Student", worker: "Dining worker", admin: "Administrator" };

function ProfileForm({ user }: { user: User }) {
  const setUser = useAuthStore((s) => s.setUser);
  const isStudent = user.role === "student";
  const save = useMutation({
    mutationFn: async (values: ProfileValues) =>
      (
        await api.patch<User>("/users/me", {
          full_name: values.full_name,
          ...(isStudent && {
            phone_number: values.phone_number || undefined,
            notification_preferences: {
              email: values.email_updates,
              sms: values.sms_updates,
              push: true,
            },
          }),
        })
      ).data,
    onSuccess: (updated) => {
      setUser(updated);
      toast.success("Profile saved");
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user.full_name,
      phone_number: user.phone_number ?? "",
      email_updates: user.notification_preferences?.email ?? true,
      sms_updates: user.notification_preferences?.sms ?? false,
    },
  });

  return (
    <form
      onSubmit={handleSubmit((v) => save.mutate(v))}
      noValidate
      aria-labelledby="profile-heading"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="profile-heading" className="text-lg font-semibold">
        Your details
      </h2>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-600">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </div>
        <div>
          <dt className="text-slate-600">Account type</dt>
          <dd className="font-medium">{ROLE_LABELS[user.role]}</dd>
        </div>
        {isStudent && (
          <div>
            <dt className="text-slate-600">College ID</dt>
            <dd className="font-medium">{user.college_id_number}</dd>
          </div>
        )}
      </dl>

      <FormField id="profile-name" label="Full name" error={errors.full_name?.message}>
        {(aria) => <Input autoComplete="name" {...aria} {...register("full_name")} />}
      </FormField>

      {isStudent && (
        <>
          <FormField id="profile-phone" label="Phone" error={errors.phone_number?.message}>
            {(aria) => (
              <Input type="tel" autoComplete="tel" {...aria} {...register("phone_number")} />
            )}
          </FormField>
          <fieldset className="space-y-2">
            <legend className="font-medium">When my order is ready, notify me by</legend>
            {(["email_updates", "sms_updates"] as const).map((field) => (
              <div key={field} className="flex items-center gap-2">
                <Controller
                  control={control}
                  name={field}
                  render={({ field: checkbox }) => (
                    <Checkbox
                      id={field}
                      checked={checkbox.value}
                      onCheckedChange={(v) => checkbox.onChange(v === true)}
                    />
                  )}
                />
                <Label htmlFor={field} className="font-normal">
                  {field === "email_updates" ? "Email" : "Text message (SMS)"}
                </Label>
              </div>
            ))}
          </fieldset>
        </>
      )}

      {save.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getErrorMessage(save.error)}
        </p>
      )}
      <Button type="submit" disabled={!isDirty || save.isPending}>
        {save.isPending && <Spinner />}
        Save changes
      </Button>
    </form>
  );
}

function PasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });
  const change = useMutation({
    mutationFn: async ({ current_password, new_password }: PasswordValues) =>
      api.post("/users/me/change-password", { current_password, new_password }),
    onSuccess: () => {
      reset();
      toast.success("Password changed");
    },
  });

  return (
    <form
      onSubmit={handleSubmit((v) => change.mutate(v))}
      noValidate
      aria-labelledby="password-heading"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="password-heading" className="text-lg font-semibold">
        Change password
      </h2>
      <FormField
        id="current_password"
        label="Current password"
        error={errors.current_password?.message}
      >
        {(aria) => (
          <Input
            type="password"
            autoComplete="current-password"
            {...aria}
            {...register("current_password")}
          />
        )}
      </FormField>
      <FormField id="new_password" label="New password" error={errors.new_password?.message}>
        {(aria) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...aria}
            {...register("new_password")}
          />
        )}
      </FormField>
      <FormField
        id="confirm_new_password"
        label="Confirm new password"
        error={errors.confirm?.message}
      >
        {(aria) => (
          <Input type="password" autoComplete="new-password" {...aria} {...register("confirm")} />
        )}
      </FormField>
      {change.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getErrorMessage(change.error)}
        </p>
      )}
      <Button type="submit" variant="outline" disabled={change.isPending}>
        {change.isPending && <Spinner />}
        Update password
      </Button>
    </form>
  );
}

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="Profile" description={`Signed in as ${user.full_name}`} />
      <ProfileForm user={user} />
      <PasswordForm />
    </div>
  );
}
