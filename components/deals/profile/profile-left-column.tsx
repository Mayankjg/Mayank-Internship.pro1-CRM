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
  Hash,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileCard } from "./profile-card";
import { AddProductContent, AddTagContent, ChangePipelineContent } from "./dialogs";
import type { DealInfo, ProductFormData } from "./types";

interface ProfileLeftColumnProps {
  lead: DealInfo;
  onEditContact: () => void;
  addProductOpen: boolean;
  setAddProductOpen: (open: boolean) => void;
  productFormOpen: boolean;
  setProductFormOpen: (open: boolean) => void;
  onProductAdd: (data: ProductFormData) => void;
  addTagOpen: boolean;
  setAddTagOpen: (open: boolean) => void;
  tagFormOpen: boolean;
  setTagFormOpen: (open: boolean) => void;
  onTagAdd: (tagId: string, tagName: string) => void;
  onRemoveTag?: (tagId: string) => void;
  onRemoveProduct?: (productId: string) => void;
  changePipelineOpen: boolean;
  setChangePipelineOpen: (open: boolean) => void;
  onStageSelect: (stage: string) => void;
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
    <div className="flex flex-col gap-3">
      {/* Contact Info */}
      <ProfileCard title="Contact info" action="Edit" onAction={onEditContact}>
        {[
          { icon: Mail, label: "Email", value: lead.email, isLink: true },
          { icon: Phone, label: "Phone", value: lead.phone, isLink: true },
          { icon: Hash, label: "Code", value: lead.countryCode },
          { icon: Building2, label: "Company", value: lead.company },
          { icon: Globe, label: "Website", value: lead.website, isLink: true },
          { icon: Megaphone, label: "Source", value: lead.source },
          { icon: MapPin, label: "Address", value: lead.address },
          { icon: Calendar, label: "Created", value: lead.createdAt },
        ].map(({ icon: Icon, label, value, isLink }) => (
          <div
            className="flex items-start gap-2 border-b border-border py-[6px] text-xs last:border-b-0 last:pb-0"
            key={label}
          >
            <Icon className="mt-px size-4 shrink-0 text-muted-foreground/60" />
            <span className="w-[54px] shrink-0 text-muted-foreground">{label}</span>
            <span className={cn("flex-1 break-all", isLink ? "text-primary" : "text-foreground")}>
              {value}
            </span>
          </div>
        ))}
      </ProfileCard>

      {/* Products */}
      <ProfileCard 
        title="Products" 
        actionButton={
          <Popover open={addProductOpen} onOpenChange={setAddProductOpen}>
            <PopoverTrigger asChild>
              <Button 
                variant="link" 
                className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddProductOpen(true);
                }}
              >
                + Add
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start" side="bottom">
              {addProductOpen && (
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
              )}
            </PopoverContent>
          </Popover>
        }
      >
        {lead.products.length === 0 ? (
          <p className="text-xs text-muted-foreground/60 py-1 text-center">No products added.</p>
        ) : (
          lead.products.map((product) => {
            const ProductIcon = product.name.toLowerCase().includes("marketing") ? Megaphone : Box;
            return (
              <div
                className="flex items-center gap-[9px] border-b border-border py-2 last:border-b-0 last:pb-0"
                key={product.id}
              >
                <div className="flex size-[27px] items-center justify-center rounded-[7px] bg-primary/10 text-primary">
                  <ProductIcon className="size-4" />
                </div>
                <span className="flex-1 text-xs-plus font-medium text-foreground">{product.name}</span>
                <button
                  type="button"
                  aria-label={`Remove product ${product.name}`}
                  onClick={() => onRemoveProduct?.(product.id)}
                  className="size-7 flex items-center justify-center rounded-md text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </ProfileCard>

      {/* Pipeline & Stage */}
      <ProfileCard
        title="Pipeline & Stage"
        actionButton={
          <Popover open={changePipelineOpen} onOpenChange={setChangePipelineOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="link"
                className="h-auto p-0 text-xs text-primary hover:text-primary/80"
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
        }
      >
        <div className="flex justify-between border-b border-border py-[6px] text-xs-plus">
          <span className="text-muted-foreground">Pipeline</span>
          <span className="font-medium text-foreground">{lead.pipeline}</span>
        </div>
        <div className="flex items-center justify-between border-b border-border py-[6px] text-xs-plus">
          <span className="text-muted-foreground">Stage</span>
          <Badge variant="deal">{lead.stage}</Badge>
        </div>
        <div className="flex justify-between py-[6px] text-xs-plus">
          <span className="text-muted-foreground">Est. close</span>
          <span className="font-medium text-foreground">{lead.estClose}</span>
        </div>
        <div className="mt-[9px]">
          <div className="mb-1 flex justify-between text-xs-plus">
            <span className="text-muted-foreground">Probability</span>
            <span className="font-semibold text-success">{lead.probability}%</span>
          </div>
          <div className="h-[5px] overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary" style={{ width: `${lead.probability}%` }} />
          </div>
        </div>
      </ProfileCard>

      {/* Tags */}
      <ProfileCard 
        title="Tags" 
        actionButton={
          <Popover open={addTagOpen} onOpenChange={setAddTagOpen}>
            <PopoverTrigger asChild>
              <Button 
                variant="link" 
                className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddTagOpen(true);
                }}
              >
                + Add
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start" side="bottom">
              {addTagOpen && (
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
              )}
            </PopoverContent>
          </Popover>
        }
      >
        <div className="flex flex-wrap gap-[5px]">
          {lead.tags.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 py-1 w-full text-center">No tags added.</p>
          ) : (
            lead.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="flex items-center gap-1 pr-1"
                style={{
                  borderColor: tag.color,
                  color: tag.color,
                  backgroundColor: tag.color + '1A',
                }}
              >
                <span>{tag.name}</span>
                <button
                  type="button"
                  aria-label={`Remove tag ${tag.name}`}
                  onClick={() => onRemoveTag?.(tag.id)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12"/>
                  </svg>
                </button>
              </Badge>
            ))
          )}
        </div>
      </ProfileCard>
    </div>
  );
}
