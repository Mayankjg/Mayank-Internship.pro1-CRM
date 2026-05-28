"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Save, Bell, Mail, MessageSquare, Phone } from "lucide-react";
import { toast } from "sonner";

export function NotificationSettings() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    newLeads: true,
    leadUpdates: true,
    dealClosed: true,
    taskReminders: true,
    teamMentions: true,
    weeklyReport: false,
    monthlyReport: true,
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = (field: string) => {
    setSettings((prev) => ({ ...prev, [field]: !prev[field as keyof typeof prev] }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Notification settings saved successfully");
    } catch (error) {
      toast.error("Failed to save notification settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Notification Channels</CardTitle>
          <CardDescription>
            Choose how you want to receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gray-500" />
              <div>
                <Label htmlFor="email-notifications" className="text-base font-medium">
                  Email Notifications
                </Label>
                <p className="text-sm text-gray-500">
                  Receive notifications via email
                </p>
              </div>
            </div>
            <Switch
              id="email-notifications"
              checked={settings.emailNotifications}
              onCheckedChange={() => handleToggle("emailNotifications")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-gray-500" />
              <div>
                <Label htmlFor="push-notifications" className="text-base font-medium">
                  Push Notifications
                </Label>
                <p className="text-sm text-gray-500">
                  Receive push notifications in browser
                </p>
              </div>
            </div>
            <Switch
              id="push-notifications"
              checked={settings.pushNotifications}
              onCheckedChange={() => handleToggle("pushNotifications")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-gray-500" />
              <div>
                <Label htmlFor="sms-notifications" className="text-base font-medium">
                  SMS Notifications
                </Label>
                <p className="text-sm text-gray-500">
                  Receive notifications via SMS
                </p>
              </div>
            </div>
            <Switch
              id="sms-notifications"
              checked={settings.smsNotifications}
              onCheckedChange={() => handleToggle("smsNotifications")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity Notifications</CardTitle>
          <CardDescription>
            Manage notifications for different activities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="new-leads" className="text-base font-medium">
                New Leads
              </Label>
              <p className="text-sm text-gray-500">
                Get notified when new leads are created
              </p>
            </div>
            <Switch
              id="new-leads"
              checked={settings.newLeads}
              onCheckedChange={() => handleToggle("newLeads")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="lead-updates" className="text-base font-medium">
                Lead Updates
              </Label>
              <p className="text-sm text-gray-500">
                Get notified when leads are updated
              </p>
            </div>
            <Switch
              id="lead-updates"
              checked={settings.leadUpdates}
              onCheckedChange={() => handleToggle("leadUpdates")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="deal-closed" className="text-base font-medium">
                Deal Closed
              </Label>
              <p className="text-sm text-gray-500">
                Get notified when deals are closed
              </p>
            </div>
            <Switch
              id="deal-closed"
              checked={settings.dealClosed}
              onCheckedChange={() => handleToggle("dealClosed")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="task-reminders" className="text-base font-medium">
                Task Reminders
              </Label>
              <p className="text-sm text-gray-500">
                Get reminded about upcoming tasks
              </p>
            </div>
            <Switch
              id="task-reminders"
              checked={settings.taskReminders}
              onCheckedChange={() => handleToggle("taskReminders")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="team-mentions" className="text-base font-medium">
                Team Mentions
              </Label>
              <p className="text-sm text-gray-500">
                Get notified when someone mentions you
              </p>
            </div>
            <Switch
              id="team-mentions"
              checked={settings.teamMentions}
              onCheckedChange={() => handleToggle("teamMentions")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reports</CardTitle>
          <CardDescription>
            Manage periodic report notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="weekly-report" className="text-base font-medium">
                Weekly Report
              </Label>
              <p className="text-sm text-gray-500">
                Receive weekly performance summary
              </p>
            </div>
            <Switch
              id="weekly-report"
              checked={settings.weeklyReport}
              onCheckedChange={() => handleToggle("weeklyReport")}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="monthly-report" className="text-base font-medium">
                Monthly Report
              </Label>
              <p className="text-sm text-gray-500">
                Receive monthly performance summary
              </p>
            </div>
            <Switch
              id="monthly-report"
              checked={settings.monthlyReport}
              onCheckedChange={() => handleToggle("monthlyReport")}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading}>
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
