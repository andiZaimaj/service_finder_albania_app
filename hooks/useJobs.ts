import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as jobsApi from "@/lib/api/jobs";
import * as proposalsApi from "@/lib/api/proposals";
import { usePagedQuery } from "./usePagedQuery";

export function useMyJobs() {
  return useQuery({
    queryKey: ["myJobs"],
    queryFn: jobsApi.getMyJobs,
  });
}

export function useBrowseJobs(filters: jobsApi.JobFilters) {
  return usePagedQuery({
    queryKey: ["browseJobs", filters],
    fetchPage: (page) => jobsApi.getBrowseJobs(filters, page),
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: () => jobsApi.getJob(id),
    enabled: !!id,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: jobsApi.CreateJobData) => jobsApi.createJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
    },
  });
}

export function useJobProposals(jobId: string) {
  return useQuery({
    queryKey: ["proposals", jobId],
    queryFn: () => proposalsApi.getJobProposals(jobId),
    enabled: !!jobId,
  });
}

export function useMyProposals() {
  return useQuery({
    queryKey: ["myProposals"],
    queryFn: proposalsApi.getMyProposals,
  });
}

export function useSubmitProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, ...data }: { jobId: string; message: string; priceEstimate: number }) =>
      proposalsApi.submitProposal(jobId, data),
    onSuccess: (_, { jobId }) => {
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["myProposals"] });
    },
  });
}

export function useUpdateProposalStatus(jobId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { proposalId: string; status: "ACCEPTED" | "REJECTED" }) =>
      proposalsApi.updateProposalStatus(data.proposalId, data.status),
    onSuccess: () => {
      // Accepting also closes the job and rejects the other proposals.
      queryClient.invalidateQueries({ queryKey: ["proposals", jobId] });
      queryClient.invalidateQueries({ queryKey: ["job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
    },
  });
}
