import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "@/css/login.css";

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    // Dummy login - always successful for now
    navigate("/menu");
  };

  return (
    <div className="login-container">
      <Card className="login-card">
        <CardHeader className="login-header">
          {/* Logo */}
          <div className="logo-wrapper">
            <div className="logo-box">
              <span className="logo-emoji">🍕</span>
            </div>
          </div>
          <CardTitle className="login-title">Welcome to LastBite</CardTitle>
          <CardDescription className="login-description">
            Sign in to order delicious food
          </CardDescription>
        </CardHeader>

        <CardContent className="login-content">
          <div className="login-form">
            <div className="form-group">
              <Label htmlFor="email" className="form-label">
                Email
              </Label>
              <Input id="email" type="email" placeholder="your@email.com" className="login-field" />
            </div>

            <div className="form-group">
              <Label htmlFor="password" className="form-label">
                Password
              </Label>
              <Input id="password" type="password" placeholder="••••••••" className="login-field" />
            </div>

            <Button onClick={handleLogin} className="login-btn" size="lg">
              Sign In
            </Button>

            <p className="signup-text">
              Don&apos;t have an account? <span className="signup-link">Sign up</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
