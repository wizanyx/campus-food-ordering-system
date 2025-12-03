import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    // Dummy login - always successful for now
    navigate("/menu");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-orange-50 to-red-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-orange-500 to-red-600">
              <span className="text-4xl font-bold text-white">🍕</span>
            </div>
          </div>
          <CardTitle className="text-3xl">Welcome to FoodHub</CardTitle>
          <CardDescription>Sign in to order delicious food</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="your@email.com" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" />
          </div>

          <Button
            onClick={handleLogin}
            className="w-full bg-linear-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
            size="lg"
          >
            Sign In
          </Button>

          <p className="text-muted-foreground text-center text-sm">
            Don&apos;t have an account?{" "}
            <span className="cursor-pointer font-semibold text-orange-600 hover:underline">
              Sign up
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
