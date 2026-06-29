import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageIcon } from "lucide-react";
import { useSignatureBuilderStore } from "./store";

interface ImageModalProps {
  blockId: string | null;
  onClose: (canceled: boolean) => void;
}

export function ImageModal({ blockId, onClose }: ImageModalProps) {
  const [imageType, setImageType] = useState("brand-kit");
  const [imageUrl, setImageUrl] = useState("");
  const [base64Image, setBase64Image] = useState("");
  
  const { updateBlockContent } = useSignatureBuilderStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOk = () => {
    if (!blockId) return;
    
    let content = "";
    if (imageType === "linked") {
      content = imageUrl;
    } else if (imageType === "embedded") {
      content = base64Image;
    } else if (imageType === "brand-kit") {
      // Just put a dummy logo if brand kit is selected
      content = "https://via.placeholder.com/150?text=Brand+Logo";
    }
    
    if (content) {
      updateBlockContent(blockId, content);
    }
    
    onClose(false);
  };

  const handleCancel = () => {
    onClose(true);
  };

  return (
    <Dialog open={!!blockId} onOpenChange={(open) => !open && handleCancel()}>
      <DialogContent className="sm:max-w-[600px] bg-[#f8f9fa] border-none shadow-xl p-0 overflow-hidden">
        <DialogHeader className="bg-[#f0f2f5] p-4 border-b border-slate-200">
          <DialogTitle className="text-xl font-normal text-slate-700">Image/Logo</DialogTitle>
        </DialogHeader>
        
        <div className="p-6 bg-white space-y-6">
          <p className="font-semibold text-[13px] text-slate-800">What type of image do you want to insert?</p>
          
          <RadioGroup value={imageType} onValueChange={setImageType} className="flex flex-row gap-6">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="brand-kit" id="r1" />
              <Label htmlFor="r1" className="text-sm font-normal text-slate-600">Brand Kit image</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="linked" id="r2" />
              <Label htmlFor="r2" className="text-sm font-normal text-slate-600">New linked image</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="embedded" id="r3" />
              <Label htmlFor="r3" className="text-sm font-normal text-slate-600">New embedded image</Label>
            </div>
          </RadioGroup>

          <div className="min-h-[300px]">
            {imageType === "brand-kit" && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Stored and reusable in every signature for consistency.</p>
                <a href="#" className="text-blue-600 text-sm hover:underline">Upload or edit your brand images</a>
                
                <div className="space-y-3 mt-4">
                  <div className="border border-blue-400 p-4 bg-white shadow-sm cursor-pointer hover:bg-blue-50 transition-colors">
                    <p className="font-medium text-sm text-slate-700">Logo</p>
                    <p className="text-xs text-slate-400 mt-1">Add your company logo in your Brand Kit and it will appear here automatically.</p>
                  </div>
                  <div className="border border-slate-200 p-4 bg-white shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
                    <p className="font-medium text-sm text-slate-700">Icon</p>
                    <p className="text-xs text-slate-400 mt-1">Add your smaller graphic icon in your Brand Kit and it will appear here automatically.</p>
                  </div>
                  <div className="border border-slate-200 p-4 bg-white shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
                    <p className="font-medium text-sm text-slate-700">Banner</p>
                    <p className="text-xs text-slate-400 mt-1">Add your larger graphic in your Brand Kit and it will appear here automatically.</p>
                  </div>
                </div>
              </div>
            )}

            {imageType === "linked" && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Insert an image from a public web URL. (Not recommended for logos, as the link may break.)</p>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">Linked Image URL:</Label>
                  <Input 
                    value={imageUrl} 
                    onChange={(e) => setImageUrl(e.target.value)} 
                    className="rounded-sm border-slate-300 h-8 text-sm"
                  />
                </div>
                
                <div className="border border-slate-200 h-[250px] w-full flex items-center justify-center overflow-hidden bg-slate-50">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <ImageIcon className="text-slate-300 w-16 h-16 opacity-50" />
                  )}
                </div>
              </div>
            )}

            {imageType === "embedded" && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Add an image directly from your computer (PNG recommended for best quality). This will be saved only in this signature, not in your Brand Kit.</p>
                <p className="text-sm text-slate-600 mb-4">Upload image files as PNG for best image quality.</p>
                
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Input 
                      type="file" 
                      accept="image/png, image/jpeg, image/gif" 
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <Button variant="default" className="bg-[#1a2035] hover:bg-[#2a3045] rounded-full px-6 py-1 h-9 pointer-events-none">
                      Upload Image
                    </Button>
                  </div>
                  <span className="text-xs text-slate-500">Maximum Size: 2048x2048px | 300KB</span>
                </div>
                
                <div className="border border-slate-200 h-[250px] w-full flex items-center justify-center mt-4 overflow-hidden bg-slate-50">
                  {base64Image ? (
                    <img src={base64Image} alt="Preview" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <ImageIcon className="text-slate-300 w-16 h-16 opacity-50" />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-2">
          <Button variant="default" onClick={handleOk} className="bg-[#1a2035] hover:bg-[#2a3045] rounded-full px-8 h-9 font-medium text-white">OK</Button>
          <Button variant="outline" onClick={handleCancel} className="rounded-full px-6 h-9 font-medium text-slate-700 bg-white hover:bg-slate-50 border-slate-300">Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
