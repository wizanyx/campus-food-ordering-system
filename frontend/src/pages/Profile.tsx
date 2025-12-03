import { Mail, MapPin, Phone } from "lucide-react";

import NavBar from "@/components/layout/NavBar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Profile() {
  return (
    <>
      <NavBar />
      <div className="bg-background min-h-screen py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card>
            {/* Header with Gradient */}
            <CardHeader className="bg-linear-to-r from-orange-500 to-red-600 pb-12 text-center text-white">
              <div className="mb-4 flex justify-center">
                <Avatar className="h-24 w-24 border-4 border-white">
                  <AvatarFallback className="bg-white text-3xl font-bold text-orange-600">
                    JD
                  </AvatarFallback>
                </Avatar>
              </div>
              <CardTitle className="mb-2 text-3xl">John Doe</CardTitle>
              <CardDescription className="text-orange-100">Food Lover</CardDescription>
            </CardHeader>

            <CardContent className="p-8">
              <h2 className="mb-6 text-2xl font-bold">Profile Information</h2>

              <div className="space-y-4">
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                      <Mail className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Email</p>
                      <p className="font-semibold">john.doe@example.com</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                      <Phone className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Phone</p>
                      <p className="font-semibold">(555) 123-4567</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                      <MapPin className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Address</p>
                      <p className="font-semibold">123 Main St, City, State 12345</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-8 border-orange-200 bg-orange-50">
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">Profile page is under construction 🚧</p>
                  <p className="text-muted-foreground mt-2 text-sm">More features coming soon!</p>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
