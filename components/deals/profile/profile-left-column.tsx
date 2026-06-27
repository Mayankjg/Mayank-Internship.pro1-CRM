import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Box,
  Building2,
  Calendar,
  Globe,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileCard } from "./profile-card";
import { AddProductContent, AddTagContent, ChangePipelineContent } from "./dialogs";
import type { DealInfo, ProductFormData } from "./types";

interface ProfileLeftColumnProps {
  lead: DealInfo;
  onEditContact?: () => void;
  onAddProduct?: () => void;
  onAddTag?: () => void;
  addProductOpen: boolean;
  setAddProductOpen: (open: boolean) => void;
  productFormOpen: boolean;
  setProductFormOpen: (open: boolean) => void;
  onProductAdd?: (data: ProductFormData) => void;
  addTagOpen: boolean;
  setAddTagOpen: (open: boolean) => void;
  tagFormOpen: boolean;
  setTagFormOpen: (open: boolean) => void;
  onTagAdd?: (tagId: string, tagName: string) => void;
  onRemoveTag?: (tagId: string) => void;
  onRemoveProduct?: (productId: string) => void;
  changePipelineOpen: boolean;
  setChangePipelineOpen: (open: boolean) => void;
  onStageSelect?: (stage: string) => void;
}

export function ProfileLeftColumn({
  lead,
  onEditContact,
  addProductOpen,
  setAddProductOpen,
  productFormOpen,
  setProductFormOpen,
  onProductAdd,
  addTagOpen,
  setAddTagOpen,
  tagFormOpen,
  setTagFormOpen,
  onTagAdd,
  onRemoveTag,
  onRemoveProduct,
  changePipelineOpen,
  setChangePipelineOpen,
  onStageSelect,
}: ProfileLeftColumnProps) {
  return (
    <div className="flex flex-col gap-[18px]">
      <ProfileCard title="Contact info" action={onEditContact ? "Edit" : undefined} onAction={onEditContact}>
        <div className="flex flex-col gap-[18px]">
          {[
            { icon: Mail, label: "Email", value: lead.email },
            { icon: Phone, label: "Phone", value: lead.phone },
            { icon: Building2, label: "Company", value: lead.company },
            { icon: Globe, label: "Website", value: lead.website },
            { icon: MapPin, label: "Location", value: lead.address },
            { icon: Megaphone, label: "Source", value: lead.source },
            { icon: Clock, label: "Created", value: lead.createdAt },
          ].map(({ icon: Icon, label, value }) => (
            <div
              className="flex items-start gap-[14px]"
              key={label}
            >
              <Icon className="mt-[3px] size-[19px] shrink-0 text-[#A9AAB4]" />
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-[#A9AAB4] mb-[2px] uppercase">{label}</div>
                <div className="text-[14.5px] font-bold text-[#1A1B25] break-all">
                  {value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ProfileCard>

      <ProfileCard
        title="Products"
        actionButton={onProductAdd ? (
          <Popover open={addProductOpen} onOpenChange={setAddProductOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="link"
                className="h-auto p-0 text-[14px] font-bold text-[#5B57E0] hover:text-[#5B57E0]/90 transition-colors shadow-none hover:no-underline"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddProductOpen(true);
                }}
              >
                + Add
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start" side="bottom">
              <AddProductContent
                isFormOpen={productFormOpen}
                onFormOpenChange={setProductFormOpen}
                onAdd={(data) => {
                  onProductAdd(data);
                  setAddProductOpen(false);
                  setProductFormOpen(false);
                }}
                onPopoverClose={() => setAddProductOpen(false)}
                renderFormOnly={false}
              />
            </PopoverContent>
          </Popover>
        ) : undefined}
      >
        {lead.products.length === 0 ? (
          <p className="text-xs text-muted-foreground/60 py-1 text-center">No products added.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {lead.products.map((product) => {
              const ProductIcon = product.name.toLowerCase().includes("marketing") ? Megaphone : Box;
              return (
                <div className="flex items-center justify-between border border-[#EDEDF3] rounded-[11px] p-[13px_15px]" key={product.id}>
                  <div className="flex items-center gap-[11px]">
                    <div className="flex size-[32px] items-center justify-center rounded-[8px] bg-[#F0EFFE] text-[#5B57E0] shrink-0">
                      <ProductIcon className="size-[17px]" />
                    </div>
                    <span className="text-[14.5px] font-bold text-[#1A1B25]">{product.name}</span>
                  </div>
                  {onRemoveProduct && (
                    <button
                      type="button"
                      aria-label={`Remove product ${product.name}`}
                      onClick={() => onRemoveProduct(product.product_id)}
                      className="size-8 flex items-center justify-center rounded-md text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ProfileCard>

      <ProfileCard
        title="Pipeline & Stage"
        actionButton={onStageSelect ? (
          <Popover open={changePipelineOpen} onOpenChange={setChangePipelineOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="link"
                className="h-auto p-0 text-[14px] font-bold text-[#5B57E0] hover:text-[#5B57E0]/90 transition-colors shadow-none hover:no-underline"
                onClick={(e) => {
                  e.stopPropagation();
                  setChangePipelineOpen(true);
                }}
              >
                Edit
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start" side="bottom">
              <ChangePipelineContent
                currentStage={lead.stage}
                onSelect={(stage) => {
                  onStageSelect(stage);
                  setChangePipelineOpen(false);
                }}
                onPopoverClose={() => setChangePipelineOpen(false)}
              />
            </PopoverContent>
          </Popover>
        ) : undefined}
      >
        <div className="flex flex-col gap-[16px]">
          <div className="flex justify-between items-center">
            <span className="text-[13.5px] text-[#8A8B96] font-bold">Pipeline</span>
            <span className="text-[14.5px] font-bold text-[#1A1B25]">{lead.pipeline}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] text-[#8A8B96] font-bold">Current stage</span>
            <span className="px-[12px] py-[4px] rounded-[7px] bg-[#F0EFFE] text-[#5B57E0] text-[13px] font-bold">
              {lead.stage}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[13.5px] text-[#8A8B96] font-bold">Est. close</span>
            <span className="text-[14.5px] font-bold text-[#1A1B25]">{lead.estClose}</span>
          </div>
          <div className="mt-1">
            <div className="mb-2 flex justify-between items-center">
              <span className="text-[13.5px] text-[#8A8B96] font-bold">Win probability</span>
              <span className="text-[14.5px] font-bold text-[#16A36A]">{lead.probability}%</span>
            </div>
            <div className="h-[9px] overflow-hidden rounded-full bg-[#ECECF4]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#16A36A]" style={{ width: `${lead.probability}%` }} />
            </div>
          </div>
        </div>
      </ProfileCard>

      <ProfileCard
        title="Tags"
        actionButton={onTagAdd ? (
          <Popover open={addTagOpen} onOpenChange={setAddTagOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="link"
                className="h-auto p-0 text-[14px] font-bold text-[#5B57E0] hover:text-[#5B57E0]/90 transition-colors shadow-none hover:no-underline"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddTagOpen(true);
                }}
              >
                + Add
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start" side="bottom">
              <AddTagContent
                isFormOpen={tagFormOpen}
                onFormOpenChange={setTagFormOpen}
                onAdd={(tagId, tagName) => {
                  onTagAdd(tagId, tagName);
                  setAddTagOpen(false);
                  setTagFormOpen(false);
                }}
                onPopoverClose={() => setAddTagOpen(false)}
                renderFormOnly={false}
              />
            </PopoverContent>
          </Popover>
        ) : undefined}
      >
        <div className="flex flex-wrap gap-[9px]">
          {lead.tags.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 py-1 w-full text-center">No tags added.</p>
          ) : (
            lead.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="flex items-center gap-1 pr-[8px] pl-[12px] py-[6px] rounded-[8px] text-[13px] font-bold border-none"
                style={{ color: tag.color, backgroundColor: tag.color + "1A" }}
              >
                <span>{tag.name}</span>
                {onRemoveTag && (
                  <button
                    type="button"
                    aria-label={`Remove tag ${tag.name}`}
                    onClick={() => onRemoveTag(tag.id)}
                    className="ml-1.5 rounded-full p-0.5 hover:bg-black/10 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </Badge>
            ))
          )}
        </div>
      </ProfileCard>
    </div>
  );
}