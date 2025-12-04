import { Mail, MapPin, Phone, User } from "lucide-react";

import NavBar from "@/components/layout/NavBar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import "@/css/Profile.css";

export default function Profile() {
  return (
    <>
      <NavBar />
      <div className="profile-container">
        <div className="profile-wrapper">
          <Card className="profile-card">
            {/* Header with Gradient */}
            <CardHeader className="profile-header">
              <div className="profile-picture-wrapper">
                <div className="profile-picture-container">
                  <Avatar className="profile-picture">
                    <AvatarFallback className="profile-avatar-fallback">
                      <User className="profile-icon" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="status-indicator"></div>
                </div>
              </div>
              <CardTitle className="profile-name">John Doe</CardTitle>
              <CardDescription className="profile-role">Food Lover</CardDescription>
            </CardHeader>

            <CardContent className="profile-content">
              <h2 className="profile-section-title">Profile Information</h2>

              <div className="contact-info">
                <Card className="contact-card">
                  <CardContent className="contact-item">
                    <div className="icon-wrapper email-icon">
                      <Mail className="icon" />
                    </div>
                    <div>
                      <p className="contact-label">Email</p>
                      <p className="contact-value">john.doe@example.com</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="contact-card">
                  <CardContent className="contact-item">
                    <div className="icon-wrapper phone-icon">
                      <Phone className="icon" />
                    </div>
                    <div>
                      <p className="contact-label">Phone</p>
                      <p className="contact-value">(555) 123-4567</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="contact-card">
                  <CardContent className="contact-item">
                    <div className="icon-wrapper address-icon">
                      <MapPin className="icon" />
                    </div>
                    <div>
                      <p className="contact-label">Address</p>
                      <p className="contact-value">123 Main St, City, State 12345</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="construction-notice">
                <CardContent className="construction-content">
                  <p className="construction-text">Profile page is under construction 🚧</p>
                  <p className="construction-subtext">More features coming soon!</p>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
