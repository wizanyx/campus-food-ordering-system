import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/states";
import { homePathFor, useRegister } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/errors";
import AuthLayout from "@/pages/AuthLayout";
import { useAuthStore } from "@/stores/authStore";

const registerSchema = z
  .object({
    full_name: z.string().trim().min(1, "Enter your name.").max(100),
    email: z.email("Enter a valid email address."),
    college_id_number: z.string().trim().min(1, "Enter your college ID number.").max(50),
    phone_number: z
      .string()
      .transform((v) => v.replace(/[\s().-]/g, ""))
      .pipe(z.string().regex(/^\+?1?\d{9,15}$/, "Enter a valid phone number, e.g. +13305551234.")),
    password: z.string().min(8, "Use at least 8 characters.").max(100),
    confirm_password: z.string(),
  })
  .refine((v) => v.password === v.confirm_password, {
    message: "Passwords don't match.",
    path: ["confirm_password"],
  });

type RegisterInput = z.input<typeof registerSchema>;
type RegisterValues = z.output<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const registerStudent = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput, unknown, RegisterValues>({ resolver: zodResolver(registerSchema) });

  if (user && !registerStudent.isPending) return <Navigate to={homePathFor(user)} replace />;

  const onSubmit = ({ confirm_password: _confirm, ...values }: RegisterValues) =>
    registerStudent.mutate(values, {
      onSuccess: () => navigate("/menu", { replace: true }),
    });

  return (
    <AuthLayout title="Create your account" subtitle="Order from Lowry in a few taps">
      {registerStudent.isError && (
        <p role="alert" className="bg-destructive/10 text-destructive mb-4 rounded-md p-3 text-sm">
          {getErrorMessage(registerStudent.error, "Registration failed.")}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
        <FormField id="full_name" label="Full name" error={errors.full_name?.message}>
          {(aria) => <Input autoComplete="name" {...aria} {...register("full_name")} />}
        </FormField>
        <FormField id="reg-email" label="College email" error={errors.email?.message}>
          {(aria) => <Input type="email" autoComplete="email" {...aria} {...register("email")} />}
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="college_id_number"
            label="College ID"
            error={errors.college_id_number?.message}
          >
            {(aria) => <Input {...aria} {...register("college_id_number")} />}
          </FormField>
          <FormField
            id="phone_number"
            label="Phone"
            hint="For pickup texts"
            error={errors.phone_number?.message}
          >
            {(aria) => (
              <Input type="tel" autoComplete="tel" {...aria} {...register("phone_number")} />
            )}
          </FormField>
        </div>
        <FormField
          id="reg-password"
          label="Password"
          hint="At least 8 characters"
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
        <FormField
          id="confirm_password"
          label="Confirm password"
          error={errors.confirm_password?.message}
        >
          {(aria) => (
            <Input
              type="password"
              autoComplete="new-password"
              {...aria}
              {...register("confirm_password")}
            />
          )}
        </FormField>
        <Button type="submit" size="lg" disabled={registerStudent.isPending}>
          {registerStudent.isPending && <Spinner />}
          Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-orange-800 underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
