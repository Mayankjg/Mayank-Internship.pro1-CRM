"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Palette, Monitor, Sun, Moon } from "lucide-react";
import { toast } from "sonner";

export function AppearanceSettings() {
  const [settings, setSettings] = useState({
    theme: "light",
    accentColor: "blue",
    fontSize: "medium",
    sidebarPosition: "left",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Appearance settings saved successfully");
    } catch (error) {
      toast.error("Failed to save appearance settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Theme
          </CardTitle>
          <CardDescription>
            Choose your preferred color theme
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup value={settings.theme} onValueChange={(value) => handleChange("theme", value)}>
            <div className="flex items-center space-x-2 rounded-lg border p-4 hover:bg-gray-50 transition-colors">
              <RadioGroupItem value="light" id="light" />
              <Label htmlFor="light" className="flex items-center gap-2 cursor-pointer flex-1">
                <Sun className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="font-medium">Light</p>
                  <p className="text-sm text-gray-500">Clean and bright interface</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 rounded-lg border p-4 hover:bg-gray-50 transition-colors">
              <RadioGroupItem value="dark" id="dark" />
              <Label htmlFor="dark" className="flex items-center gap-2 cursor-pointer flex-1">
                <Moon className="h-5 w-5 text-indigo-500" />
                <div>
                  <p className="font-medium">Dark</p>
                  <p className="text-sm text-gray-500">Easy on the eyes in low light</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 rounded-lg border p-4 hover:bg-gray-50 transition-colors">
              <RadioGroupItem value="system" id="system" />
              <Label htmlFor="system" className="flex items-center gap-2 cursor-pointer flex-1">
                <Monitor className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="font-medium">System</p>
                  <p className="text-sm text-gray-500">Automatically match your system theme</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Accent Color</CardTitle>
          <CardDescription>
            Choose your preferred accent color
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-6 gap-3">
            {[
              { value: "blue", color: "bg-blue-500" },
              { value: "purple", color: "bg-purple-500" },
              { value: "green", color: "bg-green-500" },
              { value: "red", color: "bg-red-500" },
              { value: "orange", color: "bg-orange-500" },
              { value: "pink", color: "bg-pink-500" },
            ].map((color) => (
              <button
                key={color.value}
                onClick={() => handleChange("accentColor", color.value)}
                className={`h-12 w-12 rounded-lg ${color.color} transition-all hover:scale-110 ${
                  settings.accentColor === color.value
                    ? "ring-2 ring-offset-2 ring-gray-900"
                    : ""
                }`}
                aria-label={`Select ${color.value} accent color`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Display Options</CardTitle>
          <CardDescription>
            Customize how content is displayed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="font-size">Font Size</Label>
            <Select
              value={settings.fontSize}
              onValueChange={(value) => handleChange("fontSize", value)}
            >
              <SelectTrigger id="font-size">
                <SelectValue placeholder="Select font size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
                <SelectItem value="extra-large">Extra Large</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sidebar-position">Sidebar Position</Label>
            <Select
              value={settings.sidebarPosition}
              onValueChange={(value) => handleChange("sidebarPosition", value)}
            >
              <SelectTrigger id="sidebar-position">
                <SelectValue placeholder="Select sidebar position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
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
