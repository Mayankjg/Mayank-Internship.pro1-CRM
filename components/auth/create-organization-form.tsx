"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, ArrowLeft, Globe, Phone, MapPin } from "lucide-react";
import { AuthCard } from "./auth-card";
import { toast } from "sonner";
import { useCreateOrg } from "@/hooks/use-org";

const createOrgSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters")
    .max(255),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(255)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  plan: z.string().default("free"),
  website: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type CreateOrgFormData = z.infer<typeof createOrgSchema>;

interface CreateOrganizationFormProps {
  onBack: () => void;
}

export function CreateOrganizationForm({ onBack }: CreateOrganizationFormProps) {
  const router = useRouter();
  const createOrgMutation = useCreateOrg();

  const form = useForm<CreateOrgFormData>({
    resolver: zodResolver(createOrgSchema),
    defaultValues: {
      name: "",
      slug: "",
      plan: "free",
      website: "",
      phone: "",
      address: "",
    },
  });

  // Auto-generate slug from name
  useEffect(() => {
    const subscription = form.watch((value, { name: fieldName }) => {
      if (fieldName === "name" && value.name) {
        const slug = value.name
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-")
          .trim();
        form.setValue("slug", slug);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const onSubmit = (data: CreateOrgFormData) => {
    createOrgMutation.mutate(data, {
      onSuccess: () => {
        toast.success("Organization created successfully!");
        router.replace("/dashboard");
      },
      onError: (error: any) => {
        toast.error(error?.message || "Failed to create organization");
      },
    });
  };

  const isPending = createOrgMutation.isPending;

  return (
    <AuthCard isLoading={isPending}>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 -ml-2"
          disabled={isPending}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Create Organization
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Set up your organization to get started
        </p>
      </motion.div>

      <motion.div
        className="mt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Organization Name
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <Input
                {...form.register("name")}
                id="name"
                type="text"
                placeholder="Acme Solutions"
                className="h-11 pl-10"
                disabled={isPending}
                autoFocus
              />
            </div>
            {form.formState.errors.name && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="slug"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Slug
            </label>
            <Input
              {...form.register("slug")}
              id="slug"
              type="text"
              placeholder="acme-solutions"
              className="h-11"
              disabled={isPending}
            />
            {form.formState.errors.slug && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.slug.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Auto-generated from organization name
            </p>
          </div>

          <div>
            <label
              htmlFor="website"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Website (optional)
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Globe className="h-4 w-4" />
              </div>
              <Input
                {...form.register("website")}
                id="website"
                type="url"
                placeholder="https://example.com"
                className="h-11 pl-10"
                disabled={isPending}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Phone (optional)
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Phone className="h-4 w-4" />
              </div>
              <Input
                {...form.register("phone")}
                id="phone"
                type="tel"
                placeholder="+1234567890"
                className="h-11 pl-10"
                disabled={isPending}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Address (optional)
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
              </div>
              <Input
                {...form.register("address")}
                id="address"
                type="text"
                placeholder="123 Main St, City, Country"
                className="h-11 pl-10"
                disabled={isPending}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
            disabled={isPending}
          >
            {isPending ? "Creating Organization..." : "Create Organization"}
          </Button>
        </form>
      </motion.div>
    </AuthCard>
  );
}
