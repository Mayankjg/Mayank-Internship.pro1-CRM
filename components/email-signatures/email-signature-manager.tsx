"use client";

import { useMemo, useState } from "react";
import type React from "react";
import {
  BadgeCheck,
  Building2,
  Check,
  Clipboard,
  Crown,
  Eye,
  FileCode2,
  MailCheck,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  SIGNATURE_TEMPLATES,
  TOKEN_LABELS,
  buildTokenMap,
  generateSignatureHtml,
  isTemplateAllowed,
  normalizePlan,
  type SignatureFormValues,
  type SignaturePlan,
  type TenantType,
} from "@/lib/email-signatures";
import { cn } from "@/lib/utils";
import { useOrgStore } from "@/stores/org-store";
import { useSignatureStore } from "@/stores/signature-store";

const DEFAULT_VALUES: SignatureFormValues = {
  tenantType: "restaurant",
  plan: "free",
  employeeName: "Rahul Arya",
  jobTitle: "Sales Manager",
  phone: "+91 98765 43210",
  email: "rahul@pizzahub.com",
  restaurantName: "Pizza Hub Surat",
  logoUrl: "https://dummyimage.com/240x120/f4f6fb/202638.png&text=Pizza+Hub",
  primaryColor: "#0f766e",
  secondaryColor: "#ff6b00",
  orderOnlineUrl: "https://pizzahub.foodchow.com/order",
  reservationUrl: "https://pizzahub.foodchow.com/book",
  websiteUrl: "https://pizzahub.foodchow.com",
  facebookUrl: "",
  instagramUrl: "https://instagram.com/pizzahub",
  linkedinUrl: "",
  showFacebook: false,
  showInstagram: true,
  showLinkedIn: false,
};

const TENANT_LABELS: Record<TenantType, string> = {
  restaurant: "Restaurant",
  partner: "Partner / Reseller",
  internal: "FoodChow Internal",
};

export function EmailSignatureManager() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const [values, setValues] = useState<SignatureFormValues>({
    ...DEFAULT_VALUES,
    plan: normalizePlan(activeOrg?.plan),
    restaurantName: activeOrg?.name || DEFAULT_VALUES.restaurantName,
    logoUrl: activeOrg?.logo_url || DEFAULT_VALUES.logoUrl,
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState("restaurant-classic");
  const [savedNames, setSavedNames] = useState(["Default Signature", "Sales Team Signature"]);

  const availableTemplates = useMemo(
    () => SIGNATURE_TEMPLATES.filter((template) => template.tenantTypes.includes(values.tenantType)),
    [values.tenantType]
  );
  const selectedTemplate =
    SIGNATURE_TEMPLATES.find((template) => template.id === selectedTemplateId) ?? SIGNATURE_TEMPLATES[0];
  const allowedSelectedTemplate = isTemplateAllowed(selectedTemplate, values)
    ? selectedTemplate
    : availableTemplates.find((template) => isTemplateAllowed(template, values)) ?? SIGNATURE_TEMPLATES[0];
  const signatureHtml = useMemo(
    () => generateSignatureHtml(allowedSelectedTemplate, values),
    [allowedSelectedTemplate, values]
  );
  const tokenMap = useMemo(() => buildTokenMap(values), [values]);
  const isPremium = values.plan === "premium";

  const updateValue = <Key extends keyof SignatureFormValues>(key: Key, nextValue: SignatureFormValues[Key]) => {
    setValues((current) => ({ ...current, [key]: nextValue }));
  };

  const handleTenantChange = (tenantType: TenantType) => {
    setValues((current) => ({ ...current, tenantType }));
    const nextTemplate = SIGNATURE_TEMPLATES.find((template) => template.tenantTypes.includes(tenantType));
    if (nextTemplate) setSelectedTemplateId(nextTemplate.id);
  };

  const handleCopyHtml = async () => {
    await navigator.clipboard.writeText(signatureHtml);
    toast.success("Signature HTML copied.");
  };

  const handleCopySignature = async () => {
    const textContent = signatureHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

    if ("ClipboardItem" in window) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([signatureHtml], { type: "text/html" }),
          "text/plain": new Blob([textContent], { type: "text/plain" }),
        }),
      ]);
      toast.success("Rendered signature copied.");
      return;
    }

    await navigator.clipboard.writeText(textContent);
    toast.success("Signature text copied.");
  };

  const setSavedSignatureHtml = useSignatureStore((state) => state.setSavedSignatureHtml);

  const handleSave = () => {
    const nextName = `${allowedSelectedTemplate.name} ${savedNames.length + 1}`;
    setSavedNames((current) => [nextName, ...current]);
    setSavedSignatureHtml(signatureHtml);
    toast.success("Signature saved and set as default!");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <MailCheck className="h-6 w-6 text-gray-900" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Email Signatures</h1>
          </div>
          <p className="mt-1 max-w-3xl text-sm text-gray-500">
            Generate tenant-branded, token-driven signatures with Outlook-safe HTML and plan-aware restrictions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isPremium ? "green" : "amber"} className="rounded-md">
            {isPremium ? <Crown className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            {isPremium ? "Premium Plan" : "Free Plan"}
          </Badge>
          <Button variant="outline" onClick={handleCopySignature}>
            <Clipboard className="h-4 w-4" />
            Copy Signature
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <section className="border border-[#e2e6f0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Signature List</h2>
            <Badge variant="gray" className="rounded-md">{savedNames.length}</Badge>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {savedNames.map((name, index) => (
              <button
                type="button"
                key={`${name}-${index}`}
                className="flex w-full items-center justify-between border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm transition-colors hover:border-slate-300 hover:bg-white"
              >
                <span className="truncate font-medium text-slate-800">{name}</span>
                {index === 0 && <Check className="h-4 w-4 text-emerald-600" />}
              </button>
            ))}
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <Label>Tenant type</Label>
            <Select value={values.tenantType} onValueChange={(value) => handleTenantChange(value as TenantType)}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TENANT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4">
            <Label>Plan</Label>
            <Select value={values.plan} onValueChange={(value) => updateValue("plan", value as SignaturePlan)}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[minmax(360px,460px)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            <TemplatePicker
              selectedTemplateId={allowedSelectedTemplate.id}
              values={values}
              onSelect={setSelectedTemplateId}
            />
            <SettingsPanel values={values} onChange={updateValue} />
          </div>

          <div className="min-w-0 border border-[#e2e6f0] bg-white shadow-sm">
            <Tabs defaultValue="preview" className="gap-0">
              <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Generated Signature</h2>
                  <p className="text-xs text-slate-500">Table layout, inline CSS, safe image sizes, and token replacement.</p>
                </div>
                <TabsList>
                  <TabsTrigger value="preview">
                    <Eye className="h-4 w-4" />
                    Preview
                  </TabsTrigger>
                  <TabsTrigger value="html">
                    <FileCode2 className="h-4 w-4" />
                    HTML
                  </TabsTrigger>
                  <TabsTrigger value="tokens">
                    <BadgeCheck className="h-4 w-4" />
                    Tokens
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="preview" className="p-4">
                <div className="overflow-auto border border-slate-200 bg-white p-5">
                  <div dangerouslySetInnerHTML={{ __html: signatureHtml }} />
                </div>
                {!isPremium && (
                  <div className="mt-3 flex items-start gap-2 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    Free plans include the FoodChow watermark and cannot use premium templates.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="html" className="p-4">
                <div className="mb-3 flex justify-end">
                  <Button variant="outline" size="sm" onClick={handleCopyHtml}>
                    <Clipboard className="h-4 w-4" />
                    Copy HTML
                  </Button>
                </div>
                <Textarea value={signatureHtml} readOnly className="min-h-[420px] resize-none font-mono text-xs" />
              </TabsContent>

              <TabsContent value="tokens" className="p-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(TOKEN_LABELS).map(([token, label]) => (
                    <div key={token} className="border border-slate-200 bg-slate-50 p-3">
                      <div className="font-mono text-xs font-semibold text-slate-900">{token}</div>
                      <div className="mt-1 text-xs text-slate-500">{label}</div>
                      <div className="mt-2 truncate text-xs text-slate-700">{tokenMap[token as keyof typeof tokenMap] || "-"}</div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </div>
    </div>
  );
}

function TemplatePicker({
  selectedTemplateId,
  values,
  onSelect,
}: {
  selectedTemplateId: string;
  values: SignatureFormValues;
  onSelect: (templateId: string) => void;
}) {
  const templates = SIGNATURE_TEMPLATES.filter((template) => template.tenantTypes.includes(values.tenantType));

  return (
    <section className="border border-[#e2e6f0] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-slate-900" />
        <h2 className="text-base font-semibold text-slate-900">Template Library</h2>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {templates.map((template) => {
          const allowed = isTemplateAllowed(template, values);
          const selected = selectedTemplateId === template.id;

          return (
            <button
              type="button"
              key={template.id}
              disabled={!allowed}
              onClick={() => onSelect(template.id)}
              className={cn(
                "min-h-[104px] border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                selected ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold text-slate-900">{template.name}</div>
                {template.premiumOnly && <Badge variant="green" className="rounded-md">Premium</Badge>}
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500">{template.description}</p>
              <div className="mt-3 h-5 w-full bg-slate-100">
                <div
                  className="h-full"
                  style={{
                    width: template.accent === "button" ? "55%" : "28%",
                    backgroundColor: values.primaryColor,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function SettingsPanel({
  values,
  onChange,
}: {
  values: SignatureFormValues;
  onChange: <Key extends keyof SignatureFormValues>(key: Key, nextValue: SignatureFormValues[Key]) => void;
}) {
  return (
    <section className="border border-[#e2e6f0] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Palette className="h-5 w-5 text-slate-900" />
        <h2 className="text-base font-semibold text-slate-900">Signature Settings</h2>
      </div>

      <div className="mt-4 grid gap-4">
        <SettingsGroup title="Basic Info" icon={Building2}>
          <TextField label="Employee name" value={values.employeeName} onChange={(value) => onChange("employeeName", value)} />
          <TextField label="Job title" value={values.jobTitle} onChange={(value) => onChange("jobTitle", value)} />
          <TextField label="Phone" value={values.phone} onChange={(value) => onChange("phone", value)} />
          <TextField label="Email" value={values.email} onChange={(value) => onChange("email", value)} />
        </SettingsGroup>

        <SettingsGroup title="Branding" icon={Palette}>
          <TextField label="Company / restaurant" value={values.restaurantName} onChange={(value) => onChange("restaurantName", value)} />
          <TextField label="Logo URL" value={values.logoUrl} onChange={(value) => onChange("logoUrl", value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <ColorField label="Primary color" value={values.primaryColor} onChange={(value) => onChange("primaryColor", value)} disabled={values.plan === "free"} />
            <ColorField label="Secondary color" value={values.secondaryColor} onChange={(value) => onChange("secondaryColor", value)} disabled={values.plan === "free"} />
          </div>
        </SettingsGroup>

        <SettingsGroup title="Business Links" icon={MailCheck}>
          <TextField label="Order online URL" value={values.orderOnlineUrl} onChange={(value) => onChange("orderOnlineUrl", value)} />
          <TextField label="Reservation URL" value={values.reservationUrl} onChange={(value) => onChange("reservationUrl", value)} disabled={values.plan === "free"} />
          <TextField label="Website URL" value={values.websiteUrl} onChange={(value) => onChange("websiteUrl", value)} />
        </SettingsGroup>

        <SettingsGroup title="Social" icon={BadgeCheck}>
          <SocialField label="Facebook" enabled={values.showFacebook} value={values.facebookUrl} onEnabledChange={(enabled) => onChange("showFacebook", enabled)} onValueChange={(value) => onChange("facebookUrl", value)} disabled={values.plan === "free"} />
          <SocialField label="Instagram" enabled={values.showInstagram} value={values.instagramUrl} onEnabledChange={(enabled) => onChange("showInstagram", enabled)} onValueChange={(value) => onChange("instagramUrl", value)} />
          <SocialField label="LinkedIn" enabled={values.showLinkedIn} value={values.linkedinUrl} onEnabledChange={(enabled) => onChange("showLinkedIn", enabled)} onValueChange={(value) => onChange("linkedinUrl", value)} disabled={values.plan === "free"} />
        </SettingsGroup>
      </div>
    </section>
  );
}

function SettingsGroup({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <div className="grid gap-3">{children}</div>
    </div>
  );
}

function TextField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Input value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function ColorField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input type="color" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="h-10 w-12 p-1" />
        <Input value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
      </div>
    </div>
  );
}

function SocialField({
  label,
  enabled,
  value,
  disabled,
  onEnabledChange,
  onValueChange,
}: {
  label: string;
  enabled: boolean;
  value: string;
  disabled?: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <Label>{label}</Label>
        <Switch checked={enabled} disabled={disabled} onCheckedChange={onEnabledChange} />
      </div>
      <Input value={value} disabled={disabled || !enabled} onChange={(event) => onValueChange(event.target.value)} placeholder={`${label} URL`} />
    </div>
  );
}
