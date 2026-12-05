"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useSqlStore } from "@/store/useSqlStore";
import type { Problem, SqlProblem, SqlPrerequisite } from "@/types";

let navMeta: Promise<void> | null = null;

function loadNavMeta() {
  navMeta ??= fetch("/api/nav-meta")
    .then(async (res) => {
      if (!res.ok) return;
      const body = await res.json();
      if (body.stats) useAppStore.getState().initStats(body.stats);
      if (body.dueCounts) useAppStore.getState().setDueCounts(body.dueCounts);
    })
    .catch(() => {
      navMeta = null;
    });
  return navMeta;
}

export function StoreProvider({
  isAdmin,
  children,
}: {
  isAdmin: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (isAdmin) void loadNavMeta();
  }, [isAdmin]);

  return <>{children}</>;
}

export function DsaCatalogHydrator({ problems }: { problems: Problem[] }) {
  const initialized = useRef(false);
  if (!initialized.current) {
    useAppStore.getState().initProblems(problems);
    initialized.current = true;
  }
  return null;
}

export function SqlCatalogHydrator({
  problems,
  prerequisites,
}: {
  problems: SqlProblem[];
  prerequisites: SqlPrerequisite[];
}) {
  const initialized = useRef(false);
  if (!initialized.current) {
    useSqlStore.getState().initSqlStore(problems, prerequisites);
    initialized.current = true;
  }
  return null;
}
