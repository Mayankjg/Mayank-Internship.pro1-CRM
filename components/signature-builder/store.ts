import { create } from "zustand";
import { SignatureBlock, BlockStyle, GlobalSignatureStyle } from "./types";

interface SignatureBuilderState {
  blocks: SignatureBlock[];
  selectedId: string | null;
  addBlock: (block: SignatureBlock, parentId?: string) => void;
  removeBlock: (id: string) => void;
  updateBlockStyle: (id: string, style: Partial<BlockStyle>) => void;
  updateBlockContent: (id: string, content: string) => void;
  updateBlock: (id: string, updates: Partial<SignatureBlock>) => void;
  updateSocialLinks: (id: string, links: any[]) => void; // Using any[] to avoid importing SocialLink here
  selectBlock: (id: string | null) => void;
  setBlocks: (blocks: SignatureBlock[]) => void;
  moveBlock: (activeId: string, overId: string) => void;
  activeEditor: any | null; // Using any to avoid importing TipTap Editor type here which could cause circular deps or build issues
  setActiveEditor: (editor: any | null) => void;
  wrapInGroup: (targetId: string, newBlock: SignatureBlock, position: 'left' | 'right') => void;
  insertAdjacent: (targetId: string, newBlock: SignatureBlock, position: 'top' | 'bottom') => void;
  
  globalStyle: GlobalSignatureStyle;
  updateGlobalStyle: (style: Partial<GlobalSignatureStyle>) => void;
  clearSignature: () => void;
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
  
  globalStyle: {
    fontFamily: "Calibri",
    fontSize: 11,
    color: "#000000",
    lineHeight: "normal",
    rtl: false,
    backgroundColor: "transparent",
    backgroundImageUrl: "",
    horizontalAlign: "Stretch",
    textAlign: "Inherit",
  },
  
  updateGlobalStyle: (style) => set((state) => ({ globalStyle: { ...state.globalStyle, ...style } })),
  clearSignature: () => set({ blocks: [], selectedId: null }),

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
      blocks: updateBlockInTree(state.blocks, id, (block) => {
        const updatedBlock = {
          ...block,
          style: { ...block.style, ...style },
        };
        
        // If layout was updated on a row, adjust the widths of its column children
        if (style.layout && block.type === "row" && updatedBlock.children) {
          const widths = style.layout.split('-').map(Number);
          updatedBlock.children = updatedBlock.children.map((child, idx) => ({
            ...child,
            style: { ...child.style, width: `${widths[idx] || (100 / updatedBlock.children.length)}%` }
          }));
        }
        
        return updatedBlock;
      }),
    })),

  updateBlockContent: (id, content) =>
    set((state) => ({
      blocks: updateBlockInTree(state.blocks, id, (block) => ({
        ...block,
        content,
      })),
    })),

  updateBlock: (id, updates) =>
    set((state) => ({
      blocks: updateBlockInTree(state.blocks, id, (block) => ({
        ...block,
        ...updates,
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

  wrapInGroup: (targetId, newBlock, position) =>
    set((state) => {
      const targetInfo = findBlockAndContainer(state.blocks, targetId);
      if (!targetInfo) return state;

      // If target is a column, left/right drop means insert a new column into its parent row
      if (targetInfo.block.type === "column") {
        const cleanBlocks = removeBlockInTree(state.blocks, newBlock.id);
        const insertIntoRow = (blocks: SignatureBlock[], parentId: string): SignatureBlock[] => {
          return blocks.map(block => {
            if (block.id === parentId) { // The row
              const index = block.children.findIndex(b => b.id === targetId);
              if (index === -1) return block;
              
              const generateId = () => Math.random().toString(36).substr(2, 9);
              const newCol: SignatureBlock = {
                id: `col-${generateId()}`,
                type: "column",
                style: { width: "auto" }, // Let flexbox handle it, or we could recalculate 50-50
                children: [newBlock]
              };

              const newChildren = [...block.children];
              newChildren.splice(position === 'left' ? index : index + 1, 0, newCol);
              
              // Recalculate widths
              const width = Math.floor(100 / newChildren.length) + "%";
              newChildren.forEach(c => { c.style.width = width; });

              return { ...block, children: newChildren };
            }
            if (block.children && block.children.length > 0) {
              return { ...block, children: insertIntoRow(block.children, parentId) };
            }
            return block;
          });
        };
        return { blocks: insertIntoRow(cleanBlocks, targetInfo.parentBlock!.id) };
      }

      // If already in a group, just insert adjacent
      if (targetInfo.parentBlock?.type === "group") {
        // We can just use the insertAdjacent logic by calling it directly, but since we're inside set(), we can just do it inline
        const cleanBlocks = removeBlockInTree(state.blocks, newBlock.id);
        const insertIntoTree = (blocks: SignatureBlock[], parentId: string): SignatureBlock[] => {
          return blocks.map(block => {
            if (block.id === parentId) {
              const index = block.children.findIndex(b => b.id === targetId);
              if (index === -1) return block;
              const newChildren = [...block.children];
              newChildren.splice(position === 'left' ? index : index + 1, 0, newBlock);
              return { ...block, children: newChildren };
            }
            if (block.children && block.children.length > 0) {
              return { ...block, children: insertIntoTree(block.children, parentId) };
            }
            return block;
          });
        };
        return { blocks: insertIntoTree(cleanBlocks, targetInfo.parentBlock.id) };
      }

      // Otherwise, wrap in a new group
      const cleanBlocks = removeBlockInTree(state.blocks, newBlock.id);
      
      const generateId = () => Math.random().toString(36).substr(2, 9);
      const groupId = `group-${generateId()}`;
      
      const newGroup: SignatureBlock = {
        id: groupId,
        type: "group",
        style: {},
        children: position === 'left' ? [newBlock, targetInfo.block] : [targetInfo.block, newBlock]
      };

      const replaceBlockInTree = (blocks: SignatureBlock[]): SignatureBlock[] => {
        return blocks.map(block => {
          if (block.id === targetId) return newGroup;
          if (block.children && block.children.length > 0) return { ...block, children: replaceBlockInTree(block.children) };
          return block;
        });
      };

      return { blocks: replaceBlockInTree(cleanBlocks) };
    }),

  insertAdjacent: (targetId, newBlock, position) =>
    set((state) => {
      const targetInfo = findBlockAndContainer(state.blocks, targetId);
      if (!targetInfo) return state;

      const cleanBlocks = removeBlockInTree(state.blocks, newBlock.id);
      
      const insertIntoTree = (blocks: SignatureBlock[], parentId: string | null): SignatureBlock[] => {
        if (!parentId) {
          const index = blocks.findIndex(b => b.id === targetId);
          if (index === -1) return blocks;
          const newArray = [...blocks];
          newArray.splice(position === 'top' || position === 'left' ? index : index + 1, 0, newBlock);
          return newArray;
        }

        return blocks.map(block => {
          if (block.id === parentId) {
            const index = block.children.findIndex(b => b.id === targetId);
            if (index === -1) return block;
            const newChildren = [...block.children];
            newChildren.splice(position === 'top' || position === 'left' ? index : index + 1, 0, newBlock);
            return { ...block, children: newChildren };
          }
          if (block.children && block.children.length > 0) {
            return { ...block, children: insertIntoTree(block.children, parentId) };
          }
          return block;
        });
      };

      // If target is a column, top/bottom drop means insert a new row above/below its parent row
      if (targetInfo.block.type === "column" && (position === "top" || position === "bottom")) {
        // Find the parent row
        const rowBlock = targetInfo.parentBlock;
        if (rowBlock) {
          const rowParent = findBlockAndContainer(state.blocks, rowBlock.id)?.parentBlock;
          
          const generateId = () => Math.random().toString(36).substr(2, 9);
          const newRow: SignatureBlock = {
            id: `row-${generateId()}`,
            type: "row",
            style: { layout: "100" },
            children: [
              {
                id: `col-${generateId()}`,
                type: "column",
                style: { width: "100%" },
                children: [newBlock]
              }
            ]
          };

          const doInsert = (blocks: SignatureBlock[], pId: string | null): SignatureBlock[] => {
             if (!pId) {
                const idx = blocks.findIndex(b => b.id === rowBlock.id);
                if (idx === -1) return blocks;
                const arr = [...blocks];
                arr.splice(position === 'top' ? idx : idx + 1, 0, newRow);
                return arr;
             }
             return blocks.map(b => {
                if (b.id === pId) {
                   const idx = b.children.findIndex(ch => ch.id === rowBlock.id);
                   const children = [...b.children];
                   children.splice(position === 'top' ? idx : idx + 1, 0, newRow);
                   return { ...b, children };
                }
                if (b.children) return { ...b, children: doInsert(b.children, pId) };
                return b;
             });
          };
          return { blocks: doInsert(cleanBlocks, rowParent ? rowParent.id : null) };
        }
      }

      return { blocks: insertIntoTree(cleanBlocks, targetInfo.parentBlock ? targetInfo.parentBlock.id : null) };
    }),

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

      // If the over target is a CONTAINER (column, table_cell, group), insert AS A CHILD — never as sibling
      const CONTAINER_TYPES = ["column", "table_cell", "group"];
      if (CONTAINER_TYPES.includes(overInfo.block.type)) {
        return {
          blocks: updateBlockInTree(newBlocks, overId, (container) => ({
            ...container,
            children: [...(container.children || []), activeInfo.block],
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
