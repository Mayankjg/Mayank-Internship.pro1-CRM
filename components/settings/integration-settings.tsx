"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Save, Plug, Check, X } from "lucide-react";
import { toast } from "sonner";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  apiKey?: string;
}

export function IntegrationSettings() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: "whatsapp",
      name: "WhatsApp Business",
      description: "Connect WhatsApp to send messages to leads",
      icon: "💬",
      connected: false,
    },
    {
      id: "email",
      name: "Email Service",
      description: "Integrate email marketing platform",
      icon: "📧",
      connected: true,
      apiKey: "••••••••••••1234",
    },
    {
      id: "calendar",
      name: "Calendar Sync",
      description: "Sync meetings and appointments",
      icon: "📅",
      connected: false,
    },
    {
      id: "payment",
      name: "Payment Gateway",
      description: "Process payments from customers",
      icon: "💳",
      connected: false,
    },
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleConnection = async (id: string) => {
    const integration = integrations.find((i) => i.id === id);
    if (!integration) return;

    if (!integration.connected) {
      setEditingId(id);
      setApiKeyInput("");
    } else {
      setIsLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIntegrations((prev) =>
          prev.map((i) =>
            i.id === id ? { ...i, connected: false, apiKey: undefined } : i
          )
        );
        toast.success(`${integration.name} disconnected`);
      } catch (error) {
        toast.error("Failed to disconnect");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSaveApiKey = async (id: string) => {
    if (!apiKeyInput.trim()) {
      toast.error("Please enter an API key");
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIntegrations((prev) =>
        prev.map((i) =>
          i.id === id
            ? { ...i, connected: true, apiKey: `••••••••••••${apiKeyInput.slice(-4)}` }
            : i
        )
      );
      const integration = integrations.find((i) => i.id === id);
      toast.success(`${integration?.name} connected successfully`);
      setEditingId(null);
      setApiKeyInput("");
    } catch (error) {
      toast.error("Failed to connect");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plug className="h-5 w-5" />
            Integrations
          </CardTitle>
          <CardDescription>
            Connect external services to enhance your CRM functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {integrations.map((integration) => (
            <div
              key={integration.id}
              className="rounded-lg border p-4 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{integration.icon}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{integration.name}</h3>
                      <Badge
                        variant={integration.connected ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {integration.connected ? (
                          <><Check className="h-3 w-3 mr-1" /> Connected</>
                        ) : (
                          <><X className="h-3 w-3 mr-1" /> Not Connected</>
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {integration.description}
                    </p>
                    {integration.connected && integration.apiKey && (
                      <p className="text-xs text-gray-400 mt-1">
                        API Key: {integration.apiKey}
                      </p>
                    )}
                  </div>
                </div>
                <Switch
                  checked={integration.connected}
                  onCheckedChange={() => handleToggleConnection(integration.id)}
                  disabled={isLoading}
                />
              </div>

              {editingId === integration.id && (
                <div className="space-y-3 pt-2 border-t">
                  <div className="space-y-2">
                    <Label htmlFor={`api-key-${integration.id}`}>API Key</Label>
                    <Input
                      id={`api-key-${integration.id}`}
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="Enter your API key"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleSaveApiKey(integration.id)}
                      disabled={isLoading}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      {isLoading ? "Connecting..." : "Connect"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(null);
                        setApiKeyInput("");
                      }}
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
