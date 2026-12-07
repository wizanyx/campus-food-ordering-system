import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/states";
import { homePathFor, useLogin } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/errors";
import AuthLayout from "@/pages/AuthLayout";
import { useAuthStore } from "@/stores/authStore";

const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { role: "Student", email: "student@example.com" },
  { role: "Worker", email: "worker@example.com" },
  { role: "Admin", email: "admin@example.com" },
];
const DEMO_PASSWORD = "password123";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, sessionExpired } = useAuthStore();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const from = (location.state as { from?: string } | null)?.from;

  if (user && !login.isPending) return <Navigate to={from ?? homePathFor(user)} replace />;

  const onSubmit = (values: LoginValues) =>
    login.mutate(values, {
      onSuccess: (loggedIn) => navigate(from ?? homePathFor(loggedIn), { replace: true }),
    });

  const fillDemo = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
  };

  return (
    <AuthLayout
      title="Welcome to LastBite"
      subtitle="Late-night food from Lowry, ready when you are"
    >
      {sessionExpired && !login.isError && (
        <p role="status" className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-950">
          Your session expired. Please sign in again.
        </p>
      )}
      {login.isError && (
        <p role="alert" className="bg-destructive/10 text-destructive mb-4 rounded-md p-3 text-sm">
          {getErrorMessage(login.error, "Sign in failed.")}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(aria) => (
            <Input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...aria}
              {...register("email")}
            />
          )}
        </FormField>
        <FormField id="password" label="Password" error={errors.password?.message}>
          {(aria) => (
            <Input
              type="password"
              autoComplete="current-password"
              {...aria}
              {...register("password")}
            />
          )}
        </FormField>
        <Button type="submit" size="lg" disabled={login.isPending}>
          {login.isPending && <Spinner />}
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        New here?{" "}
        <Link
          to="/register"
          className="font-medium text-orange-800 underline-offset-4 hover:underline"
        >
          Create a student account
        </Link>
      </p>

      <section aria-labelledby="demo-heading" className="mt-6 rounded-lg bg-slate-50 p-4">
        <h2 id="demo-heading" className="text-sm font-semibold text-slate-900">
          Demo accounts
        </h2>
        <p className="mb-3 text-xs text-slate-600">
          Password for all: <code className="font-mono">{DEMO_PASSWORD}</code>
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <Button
              key={account.email}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemo(account.email)}
            >
              Use {account.role}
            </Button>
          ))}
        </div>
      </section>
    </AuthLayout>
  );
}
