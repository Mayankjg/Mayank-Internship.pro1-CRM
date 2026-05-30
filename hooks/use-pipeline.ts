import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  pipelineService,
  type CreatePipelinePayload,
  type UpdatePipelinePayload,
  type CreateStagePayload,
  type UpdateStagePayload,
  type BatchUpdateStagesPayload,
  type CreateDealPayload,
  type UpdateDealPayload,
} from "@/services/pipeline-service";
import { toUIPipeline, toUIPipelineStage, toUIDeal } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export type {
  CreatePipelinePayload,
  UpdatePipelinePayload,
  CreateStagePayload,
  UpdateStagePayload,
  BatchUpdateStagesPayload,
  CreateDealPayload,
  UpdateDealPayload,
};

/* =========================
   Query Keys
========================= */

export const pipelineKeys = {
  all: (orgId: string) => ["pipelines", orgId] as const,
  lists: (orgId: string) => ["pipelines", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["pipelines", orgId, id] as const,
  stages: (orgId: string, pipelineId: string) =>
    ["pipelines", orgId, pipelineId, "stages"] as const,
  deals: (orgId: string, pipelineId: string) =>
    ["pipelines", orgId, pipelineId, "deals"] as const,
  dealDetail: (orgId: string, id: string) => ["deals", orgId, id] as const,
};

/* =========================
   usePipelines
   GET /v1/organizations/:orgId/pipelines
========================= */

export function usePipelines(orgId: string) {
  return useQuery({
    queryKey: pipelineKeys.lists(orgId),
    queryFn: () => pipelineService.list(orgId).then((res) => res.data),
    enabled: !!orgId,
    select: (response) => {
      if (!response.success || !response.data?.pipelines) {
        return [];
      }
      return response.data.pipelines.map(toUIPipeline);
    },
  });
}

/* =========================
   usePipeline
   GET /v1/organizations/:orgId/pipelines/:id
========================= */

export function usePipeline(orgId: string, id: string) {
  return useQuery({
    queryKey: pipelineKeys.detail(orgId, id),
    queryFn: () => pipelineService.getById(orgId, id).then((res) => res.data),
    enabled: !!orgId && !!id,
    select: (response) => {
      if (!response.success || !response.data?.pipeline) return null;
      return toUIPipeline(response.data.pipeline);
    },
  });
}

/* =========================
   useCreatePipeline
   POST /v1/organizations/:orgId/pipelines
========================= */

export function useCreatePipeline(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreatePipelinePayload) => {
      const res = await pipelineService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create pipeline"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: pipelineKeys.lists(orgId) });
      toast.success(response.message ?? "Pipeline created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createPipeline"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdatePipeline
   PUT /v1/organizations/:orgId/pipelines/:id
========================= */

export function useUpdatePipeline(orgId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdatePipelinePayload) => {
      const res = await pipelineService.update(orgId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update pipeline"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: pipelineKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: pipelineKeys.detail(orgId, id) });
      toast.success(response.message ?? "Pipeline updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updatePipeline"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useDeletePipeline
   DELETE /v1/organizations/:orgId/pipelines/:id
========================= */

export function useDeletePipeline(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await pipelineService.delete(orgId, id);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete pipeline"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: pipelineKeys.lists(orgId) });
      toast.success(response.message ?? "Pipeline deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deletePipeline"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}

/* =========================
   usePipelineStages
   GET /v1/organizations/:orgId/pipelines/:pipelineId/stages
========================= */

export function usePipelineStages(orgId: string, pipelineId: string) {
  return useQuery({
    queryKey: pipelineKeys.stages(orgId, pipelineId),
    queryFn: () =>
      pipelineService.listStages(orgId, pipelineId).then((res) => res.data),
    enabled: !!orgId && !!pipelineId,
    select: (response) => {
      if (!response.success || !response.data?.stages) {
        return [];
      }
      return response.data.stages.map(toUIPipelineStage);
    },
  });
}

/* =========================
   useCreateStage
   POST /v1/organizations/:orgId/pipelines/:pipelineId/stages
========================= */

export function useCreateStage(orgId: string, pipelineId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateStagePayload) => {
      const res = await pipelineService.createStage(orgId, pipelineId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create stage"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: pipelineKeys.stages(orgId, pipelineId),
      });
      toast.success(response.message ?? "Stage created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createStage"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateStage
   PUT /v1/organizations/:orgId/pipelines/:pipelineId/stages/:id
========================= */

export function useUpdateStage(orgId: string, pipelineId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateStagePayload) => {
      const res = await pipelineService.updateStage(orgId, pipelineId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update stage"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: pipelineKeys.stages(orgId, pipelineId),
      });
      toast.success(response.message ?? "Stage updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateStage"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useDeleteStage
   DELETE /v1/organizations/:orgId/pipelines/:pipelineId/stages/:id
========================= */

export function useDeleteStage(orgId: string, pipelineId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await pipelineService.deleteStage(orgId, pipelineId, id);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete stage"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: pipelineKeys.stages(orgId, pipelineId),
      });
      toast.success(response.message ?? "Stage deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteStage"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}

/* =========================
   useBatchUpdateStages
   POST /v1/organizations/:orgId/pipelines/:pipelineId/stages/batch
========================= */

export function useBatchUpdateStages(orgId: string, pipelineId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: BatchUpdateStagesPayload) => {
      const res = await pipelineService.batchUpdateStages(orgId, pipelineId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update stages"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: pipelineKeys.stages(orgId, pipelineId),
      });
      toast.success(response.message ?? "Stages updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "batchUpdateStages"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   usePipelineDeals
   GET /v1/organizations/:orgId/pipelines/:pipelineId/deals
========================= */

export function usePipelineDeals(orgId: string, pipelineId: string) {
  return useQuery({
    queryKey: pipelineKeys.deals(orgId, pipelineId),
    queryFn: () =>
      pipelineService.listDeals(orgId, pipelineId).then((res) => res.data),
    enabled: !!orgId && !!pipelineId,
    select: (response) => {
      if (!response.success || !response.data?.deals) {
        return [];
      }
      return response.data.deals.map(toUIDeal);
    },
  });
}

/* =========================
   useDeal
   GET /v1/organizations/:orgId/deals/:id
========================= */

export function useDeal(orgId: string, id: string) {
  return useQuery({
    queryKey: pipelineKeys.dealDetail(orgId, id),
    queryFn: () => pipelineService.getDealById(orgId, id).then((res) => res.data),
    enabled: !!orgId && !!id,
    select: (response) => {
      if (!response.success || !response.data?.deal) return null;
      return toUIDeal(response.data.deal);
    },
  });
}

/* =========================
   useCreateDeal
   POST /v1/organizations/:orgId/pipelines/:pipelineId/deals
========================= */

export function useCreateDeal(orgId: string, pipelineId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateDealPayload) => {
      const res = await pipelineService.createDeal(orgId, pipelineId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create deal"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: pipelineKeys.deals(orgId, pipelineId),
      });
      toast.success(response.message ?? "Deal created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createDeal"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateDeal
   PUT /v1/organizations/:orgId/deals/:id
========================= */

export function useUpdateDeal(orgId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateDealPayload) => {
      const res = await pipelineService.updateDeal(orgId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update deal"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      // Invalidate both the deal detail and the pipeline deals list
      queryClient.invalidateQueries({ queryKey: pipelineKeys.dealDetail(orgId, id) });
      // Invalidate all pipeline deals queries since we don't know which pipeline
      queryClient.invalidateQueries({ queryKey: ["pipelines", orgId] });
      toast.success(response.message ?? "Deal updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateDeal"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
}

/* =========================
   useDeleteDeal
   DELETE /v1/organizations/:orgId/deals/:id
========================= */

export function useDeleteDeal(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await pipelineService.deleteDeal(orgId, id);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete deal"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      // Invalidate all pipeline deals queries
      queryClient.invalidateQueries({ queryKey: ["pipelines", orgId] });
      toast.success(response.message ?? "Deal deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteDeal"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}
