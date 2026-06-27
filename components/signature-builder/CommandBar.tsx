import React, { useState } from "react";
import { useSignatureBuilderStore } from "./store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Undo, Redo, Save, Check } from "lucide-react";

export function CommandBar() {
  const [name, setName] = useState("Untitled Signature");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  // Later we can implement actual undo/redo via zundo or manual history stack
  const handleUndo = () => {
    // Placeholder
  };
  
  const handleRedo = () => {
    // Placeholder
  };

  const handleSave = () => {
    setIsSaving(true);
    // Mocking an API call
    setTimeout(() => {
      setIsSaving(false);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }, 1000);
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-4">
        <h2 className="text-lg font-semibold text-gray-800">Editor</h2>
        <div className="h-6 w-px bg-gray-300"></div>
        <Input 
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-64 border-transparent hover:border-gray-300 focus:border-blue-500 transition-colors bg-gray-50/50"
          placeholder="Signature Name"
        />
      </div>

      <div className="flex items-center space-x-2">
        <div className="flex items-center border border-gray-200 rounded-md p-1 mr-4 bg-gray-50">
          <Button variant="ghost" size="icon" onClick={handleUndo} className="h-8 w-8 text-gray-500 hover:text-gray-900" title="Undo">
            <Undo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRedo} className="h-8 w-8 text-gray-500 hover:text-gray-900" title="Redo">
            <Redo className="w-4 h-4" />
          </Button>
        </div>

        <Button onClick={handleSave} disabled={isSaving} className="min-w-[100px]">
          {isSaving ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Saving...</span>
            </div>
          ) : isSaved ? (
            <div className="flex items-center space-x-2 text-green-100">
              <Check className="w-4 h-4" />
              <span>Saved</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Save className="w-4 h-4" />
              <span>Save</span>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}
