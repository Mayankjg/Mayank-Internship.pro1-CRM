"use client";

import { Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ProductHeaderPresenterProps {
  onAddClick: () => void;
}

export function ProductHeaderPresenter({ onAddClick }: ProductHeaderPresenterProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <div className="flex items-center gap-2">
          <Package className="h-6 w-6 text-gray-900" />
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Products</h1>
        </div>
        <p className="text-gray-500 mt-1">Manage products that can be associated with leads.</p>
      </div>
      <Button
        onClick={onAddClick}
        className="bg-black hover:bg-zinc-800 text-white rounded-lg px-4 h-9 shadow-sm cursor-pointer"
      >
        <Plus className="h-4 w-4 mr-1" /> New Product
      </Button>
    </div>
  );
}
