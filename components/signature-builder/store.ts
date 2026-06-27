import { create } from "zustand";
import { SignatureBlock, BlockStyle } from "./types";

interface SignatureBuilderState {
  blocks: SignatureBlock[];
  selectedId: string | null;
  addBlock: (block: SignatureBlock, parentId?: string) => void;
  removeBlock: (id: string) => void;
  updateBlockStyle: (id: string, style: Partial<BlockStyle>) => void;
  updateBlockContent: (id: string, content: string) => void;
  updateSocialLinks: (id: string, links: any[]) => void; // Using any[] to avoid importing SocialLink here
  selectBlock: (id: string | null) => void;
  setBlocks: (blocks: SignatureBlock[]) => void;
  moveBlock: (activeId: string, overId: string) => void;
  activeEditor: any | null; // Using any to avoid importing TipTap Editor type here which could cause circular deps or build issues
  setActiveEditor: (editor: any | null) => void;
}

// Find a block and its parent container
const findBlockAndContainer = (
  blocks: SignatureBlock[],
  id: string,
  parent: SignatureBlock | null = null
): { block: SignatureBlock; container: SignatureBlock[]; parentBlock: SignatureBlock | null } | null => {
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].id === id) {
      return { block: blocks[i], container: blocks, parentBlock: parent };
    }
    if (blocks[i].children.length > 0) {
      const found = findBlockAndContainer(blocks[i].children, id, blocks[i]);
      if (found) return found;
    }
  }
  return null;
};

// Helper to deeply find and update a block
const updateBlockInTree = (
  blocks: SignatureBlock[],
  id: string,
  updateFn: (block: SignatureBlock) => SignatureBlock
): SignatureBlock[] => {
  return blocks.map((block) => {
    if (block.id === id) {
      return updateFn(block);
    }
    if (block.children && block.children.length > 0) {
      return { ...block, children: updateBlockInTree(block.children, id, updateFn) };
    }
    return block;
  });
};

// Helper to deeply find and remove a block
const removeBlockInTree = (blocks: SignatureBlock[], id: string): SignatureBlock[] => {
  return blocks
    .filter((block) => block.id !== id)
    .map((block) => {
      if (block.children && block.children.length > 0) {
        return { ...block, children: removeBlockInTree(block.children, id) };
      }
      return block;
    });
};

export const useSignatureBuilderStore = create<SignatureBuilderState>((set) => ({
  blocks: [],
  selectedId: null,
  activeEditor: null,
  setActiveEditor: (editor) => set({ activeEditor: editor }),

  addBlock: (block, parentId) =>
    set((state) => {
      if (!parentId) {
        return { blocks: [...state.blocks, block] };
      }
      return {
        blocks: updateBlockInTree(state.blocks, parentId, (parent) => ({
          ...parent,
          children: [...(parent.children || []), block],
        })),
      };
    }),

  removeBlock: (id) =>
    set((state) => ({
      blocks: removeBlockInTree(state.blocks, id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  updateBlockStyle: (id, style) =>
    set((state) => ({
      blocks: updateBlockInTree(state.blocks, id, (block) => ({
        ...block,
        style: { ...block.style, ...style },
      })),
    })),

  updateBlockContent: (id, content) =>
    set((state) => ({
      blocks: updateBlockInTree(state.blocks, id, (block) => ({
        ...block,
        content,
      })),
    })),

  updateSocialLinks: (id, links) =>
    set((state) => ({
      blocks: updateBlockInTree(state.blocks, id, (block) => ({
        ...block,
        socialLinks: links,
      })),
    })),

  selectBlock: (id) => set({ selectedId: id }),
  
  setBlocks: (blocks) => set({ blocks }),

  moveBlock: (activeId, overId) =>
    set((state) => {
      // If moving to the root canvas dropzone directly
      if (overId === "canvas") {
        const activeInfo = findBlockAndContainer(state.blocks, activeId);
        if (!activeInfo) return state;
        
        // Remove from old
        const newBlocks = removeBlockInTree(state.blocks, activeId);
        // Add to root
        return { blocks: [...newBlocks, activeInfo.block] };
      }

      const activeInfo = findBlockAndContainer(state.blocks, activeId);
      const overInfo = findBlockAndContainer(state.blocks, overId);

      if (!activeInfo) return state; // Active block not found

      let newBlocks = removeBlockInTree(state.blocks, activeId);

      if (!overInfo) {
        // Fallback if overId not found
        return { blocks: newBlocks }; 
      }

      // If the over target is a COLUMN, we must insert it AS A CHILD of the column, never as a sibling!
      if (overInfo.block.type === "column") {
        return {
          blocks: updateBlockInTree(newBlocks, overId, (col) => ({
            ...col,
            children: [...col.children, activeInfo.block],
          }))
        };
      }

      // If we are dropping OVER a normal item (like a text block), we insert it as a sibling near that item
      const isSameContainer = activeInfo.parentBlock?.id === overInfo.parentBlock?.id;

      if (isSameContainer) {
        // Simple array reorder within the same container
        if (overInfo.parentBlock) {
           return {
             blocks: updateBlockInTree(newBlocks, overInfo.parentBlock.id, (parent) => {
               const childrenWithoutActive = parent.children.filter(b => b.id !== activeId);
               const insertIndex = childrenWithoutActive.findIndex(b => b.id === overId);
               childrenWithoutActive.splice(insertIndex >= 0 ? insertIndex : childrenWithoutActive.length, 0, activeInfo.block);
               
               return { ...parent, children: childrenWithoutActive };
             })
           };
        } else {
           // Root level reorder
           const childrenWithoutActive = state.blocks.filter(b => b.id !== activeId);
           const insertIndex = childrenWithoutActive.findIndex(b => b.id === overId);
           childrenWithoutActive.splice(insertIndex >= 0 ? insertIndex : childrenWithoutActive.length, 0, activeInfo.block);
           return { blocks: childrenWithoutActive };
        }
      } else {
        // Moving to a different container
        if (overInfo.parentBlock) {
           return {
             blocks: updateBlockInTree(newBlocks, overInfo.parentBlock.id, (parent) => {
               const insertIndex = parent.children.findIndex(b => b.id === overId);
               const newChildren = [...parent.children];
               newChildren.splice(insertIndex >= 0 ? insertIndex : newChildren.length, 0, activeInfo.block);
               return { ...parent, children: newChildren };
             })
           };
        } else {
           // Moving to root
           const insertIndex = newBlocks.findIndex(b => b.id === overId);
           const rootBlocks = [...newBlocks];
           rootBlocks.splice(insertIndex >= 0 ? insertIndex : rootBlocks.length, 0, activeInfo.block);
           return { blocks: rootBlocks };
        }
      }
    }),
}));
