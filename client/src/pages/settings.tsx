import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/theme-provider";
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Monitor,
  Bell,
  Shield,
  LogOut,
  User,
  Info
} from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 
          className="text-2xl md:text-3xl font-bold"
          style={{ fontFamily: 'var(--font-display)' }}
          data-testid="text-settings-title"
        >
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your account preferences
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-5 w-5 text-primary" />
            Appearance
          </CardTitle>
          <CardDescription>
            Customize how the app looks
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-3 block">Theme</Label>
            <div className="flex gap-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
                className="gap-2"
                data-testid="button-theme-light"
              >
                <Sun className="h-4 w-4" />
                Light
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
                className="gap-2"
                data-testid="button-theme-dark"
              >
                <Moon className="h-4 w-4" />
                Dark
              </Button>
              <Button
                variant={theme === "system" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("system")}
                className="gap-2"
                data-testid="button-theme-system"
              >
                <Monitor className="h-4 w-4" />
                System
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Notifications
          </CardTitle>
          <CardDescription>
            Configure your notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="health-alerts">Health Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified about important health updates
              </p>
            </div>
            <Switch id="health-alerts" defaultChecked data-testid="switch-health-alerts" />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="recommendations">Daily Recommendations</Label>
              <p className="text-sm text-muted-foreground">
                Receive personalized health tips
              </p>
            </div>
            <Switch id="recommendations" defaultChecked data-testid="switch-recommendations" />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="reminders">Symptom Logging Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Reminders to log your daily symptoms
              </p>
            </div>
            <Switch id="reminders" data-testid="switch-reminders" />
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Privacy & Security
          </CardTitle>
          <CardDescription>
            Manage your data and security settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="data-sharing">Anonymous Data Sharing</Label>
              <p className="text-sm text-muted-foreground">
                Help improve health predictions with anonymized data
              </p>
            </div>
            <Switch id="data-sharing" data-testid="switch-data-sharing" />
          </div>
          <Separator />
          <div>
            <Label className="mb-2 block">Data Export</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Download all your health data
            </p>
            <Button variant="outline" size="sm" data-testid="button-export-data">
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Account
          </CardTitle>
          <CardDescription>
            Manage your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">{user?.email}</p>
              <p className="text-sm text-muted-foreground">
                Signed in with your account
              </p>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>
          <Separator />
          <div>
            <Button variant="outline" className="w-full gap-2 text-destructive hover:text-destructive" asChild data-testid="button-sign-out">
              <a href="/api/logout">
                <LogOut className="h-4 w-4" />
                Sign Out
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            About
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              <strong>HealthGuard AI Plus</strong> is an AI-powered health monitoring 
              system aligned with UN Sustainable Development Goal 3: Good Health and Well-being.
            </p>
            <p>
              This application is designed to help you track symptoms, understand health 
              risks, and make informed decisions about your well-being.
            </p>
            <p className="text-xs mt-4 pt-4 border-t">
              <strong>Disclaimer:</strong> This application is for informational purposes only 
              and is not a substitute for professional medical advice, diagnosis, or treatment.
            </p>
          </div>
          <div className="flex items-center gap-4 pt-2">
            <Badge variant="outline">Version 1.0.0</Badge>
            <Badge variant="outline">SDG-3 Aligned</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
