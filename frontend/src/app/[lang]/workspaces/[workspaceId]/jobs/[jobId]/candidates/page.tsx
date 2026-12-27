"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthProvider";
import { ApiUnavailableError } from "@/lib/api/client";
import { getJob, type JobOpening } from "@/lib/api/jobs";
import { getWorkspace, type WorkspaceDetail } from "@/lib/api/workspaces";
import { listCandidates, type Candidate } from "@/lib/api/candidates";
import { mergeFresh, replaceSaved } from "@/lib/board";
import { JobStatusBadge } from "@/components/JobStatusBadge";
import { AddCandidateModal } from "@/components/AddCandidateModal";
import { CandidateBoard } from "@/components/board/CandidateBoard";
import { AppShell } from "@/components/shell/AppShell";
import { Breadcrumbs } from "@/components/shell/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { SkeletonBlock } from "@/components/ui/Skeleton";
import { Reveal } from "@/components/motion/Reveal";
import { useI18n } from "@/i18n/LocaleProvider";

type PageState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; workspace: WorkspaceDetail; job: JobOpening; candidates: Candidate[] };

export default function JobCandidatesPage(props: PageProps<"/[lang]/workspaces/[workspaceId]/jobs/[jobId]/candidates">) {
  const { workspaceId, jobId } = use(props.params);
  const { status: authStatus, user } = useAuth();
  const router = useRouter();
  const { dict, href } = useI18n();
  const [state, setState] = useState<PageState>({ status: "loading" });
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchState = useCallback(async (): Promise<PageState> => {
    try {
      const workspace = await getWorkspace(workspaceId);
      if (!workspace) {
        return { status: "not-found" };
      }

      const job = await getJob(workspaceId, jobId);
      if (!job) {
        return { status: "not-found" };
      }

      const candidates = await listCandidates(workspaceId, jobId);
      if (!candidates) {
        return { status: "not-found" };
      }

      return { status: "ready", workspace, job, candidates };
    } catch (error) {
      return { status: error instanceof ApiUnavailableError ? "unavailable" : "error" };
    }
  }, [workspaceId, jobId]);

  // Keeps a loaded board on screen when a background reload fails, and never lets a slow
  // reload bring back a stage that a later save has already changed.
  const refresh = useCallback(() => {
    void fetchState().then((next) =>
      setState((current) => {
        if (current.status !== "ready") {
          return next;
        }
        if (next.status === "ready") {
          return { ...next, candidates: mergeFresh(current.candidates, next.candidates) };
        }
        return next.status === "not-found" ? next : current;
      }),
    );
  }, [fetchState]);

  const replaceCandidate = useCallback((saved: Candidate) => {
    setState((current) =>
      current.status === "ready"
        ? { ...current, candidates: replaceSaved(current.candidates, saved) }
        : current,
    );
  }, []);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace(href("/login"));
    }
  }, [authStatus, router, href]);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      return;
    }

    let cancelled = false;
    void fetchState().then((result) => {
      if (!cancelled) {
        setState(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authStatus, fetchState]);

  if (authStatus === "loading" || authStatus === "unauthenticated" || !user) {
    return (
      <AppShell maxWidth="2xl">
        <SkeletonBlock label={dict.nav.loadingAccount} />
      </AppShell>
    );
  }

  return (
    <AppShell maxWidth="2xl">
      <Breadcrumbs
        items={[
          { label: dict.nav.workspaceOverview, href: href(`/workspaces/${workspaceId}`) },
          { label: dict.nav.workspaceJobs, href: href(`/workspaces/${workspaceId}/jobs`) },
          {
            label: state.status === "ready" ? state.job.title : dict.jobs.newJob,
            href: href(`/workspaces/${workspaceId}/jobs/${jobId}`),
          },
          { label: dict.jobs.candidatesLink },
        ]}
      />

      <div className="mt-6">
        <BoardContent
          state={state}
          onRetry={retry}
          onAddClick={() => setShowAddModal(true)}
          onSaved={replaceCandidate}
          onStale={refresh}
        />
      </div>

      {state.status === "ready" ? (
        <AddCandidateModal
          open={showAddModal}
          workspaceId={state.workspace.id}
          jobId={state.job.id}
          onClose={() => setShowAddModal(false)}
          onAdded={() => {
            setShowAddModal(false);
            refresh();
          }}
        />
      ) : null}
    </AppShell>
  );
}

function BoardContent({
  state,
  onRetry,
  onAddClick,
  onSaved,
  onStale,
}: {
  state: PageState;
  onRetry: () => void;
  onAddClick: () => void;
  onSaved: (candidate: Candidate) => void;
  onStale: () => void;
}) {
  const { dict, href } = useI18n();

  if (state.status === "loading") {
    return <SkeletonBlock label={dict.candidates.loadingCandidates} />;
  }

  if (state.status === "not-found") {
    return (
      <div className="max-w-md">
        <h1 className="text-xl font-semibold text-text-primary">{dict.jobs.unavailableTitle}</h1>
        <p className="mt-2 text-sm text-text-secondary">{dict.jobs.unavailableDescription}</p>
        <Link href={href("/dashboard")} className="mt-4 inline-block text-sm font-medium text-brand hover:underline">
          {dict.jobs.backToWorkspaces}
        </Link>
      </div>
    );
  }

  if (state.status === "unavailable" || state.status === "error") {
    return (
      <div className="flex max-w-md flex-col items-start gap-3">
        <p className="text-sm text-text-secondary">
          {state.status === "unavailable" ? dict.common.apiUnavailable : dict.jobs.loadFailedCandidates}
        </p>
        <Button variant="primary" size="sm" onClick={onRetry}>
          {dict.common.tryAgain}
        </Button>
      </div>
    );
  }

  const { workspace, job, candidates } = state;
  const canManage = workspace.role === "Owner" || workspace.role === "Recruiter";
  const canAdd = canManage && job.status === "Open";

  return (
    <Reveal className="flex flex-col gap-8">
      <PageHeader
        title={job.title}
        description={dict.jobs.boardDescription}
        actions={
          canManage ? (
            <Button variant="primary" size="sm" disabled={!canAdd} onClick={onAddClick}>
              {dict.jobs.addCandidate}
            </Button>
          ) : undefined
        }
      />
      <div className="-mt-4">
        <JobStatusBadge status={job.status} />
      </div>

      {canManage && !canAdd ? (
        <p className="text-sm text-warning-text">
          {job.status === "Draft" ? dict.jobs.draftNotice : dict.jobs.closedNotice}
        </p>
      ) : null}

      <CandidateBoard
        workspaceId={workspace.id}
        candidates={candidates}
        canManage={canManage}
        onSaved={onSaved}
        onStale={onStale}
      />

      {!canManage ? <p className="text-xs text-text-muted">{dict.jobs.readOnlyCandidatesNotice}</p> : null}
    </Reveal>
  );
}
