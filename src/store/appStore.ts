import { create } from 'zustand';
import type { BrandConfig } from '@/types/brand';
import type { EngagementFlow, FlowEdge, FlowNode, FlowTemplate } from '@/types/flow';
import { defaultBrand } from '@/mock/brand';
import { flows as mockFlows } from '@/mock/flows';
import { templates as mockTemplates } from '@/mock/templates';

interface AppStoreState {
  brand: BrandConfig;
  flows: EngagementFlow[];
  templates: FlowTemplate[];
  sideNavCollapsed: boolean;
  jouleOpen: boolean;
  jouleInitialPrompt: string;

  setBrand: (brand: Partial<BrandConfig>) => void;
  updateFlowStatus: (id: string, status: EngagementFlow['status']) => void;
  addFlow: (flow: EngagementFlow) => void;
  updateFlow: (id: string, nodes: FlowNode[], edges: FlowEdge[]) => void;
  toggleSideNav: () => void;
  setJouleOpen: (open: boolean) => void;
  setJouleInitialPrompt: (prompt: string) => void;
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  brand: defaultBrand,
  flows: mockFlows,
  templates: mockTemplates,
  sideNavCollapsed: false,
  jouleOpen: false,
  jouleInitialPrompt: '',

  setBrand: (updates) =>
    set({ brand: { ...get().brand, ...updates } }),

  updateFlowStatus: (id, status) =>
    set({
      flows: get().flows.map((f) =>
        f.id === id ? { ...f, status } : f,
      ),
    }),

  addFlow: (flow) => set({ flows: [flow, ...get().flows] }),

  updateFlow: (id, nodes, edges) =>
    set({
      flows: get().flows.map((f) =>
        f.id === id
          ? { ...f, nodes, edges, lastModified: new Date().toISOString().slice(0, 10) }
          : f,
      ),
    }),

  toggleSideNav: () =>
    set({ sideNavCollapsed: !get().sideNavCollapsed }),

  setJouleOpen: (open) => set({ jouleOpen: open }),

  setJouleInitialPrompt: (prompt) => set({ jouleInitialPrompt: prompt }),
}));
