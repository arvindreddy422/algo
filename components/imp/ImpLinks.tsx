"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ImpLink = {
  id: number;
  title: string;
  url: string;
  createdAt: string;
  updatedAt: string;
};

type FormState = {
  title: string;
  url: string;
};

const inputClass =
  "w-full min-w-0 max-w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-500";

function emptyForm(): FormState {
  return { title: "", url: "" };
}

function hostLabel(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
      {children}
    </span>
  );
}

function LinkForm({
  form,
  setForm,
  submitting,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  form: FormState;
  setForm: (next: FormState) => void;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (event: React.FormEvent) => void;
  onCancel?: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <FieldLabel>Title</FieldLabel>
        <input
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          placeholder="System design primer"
          required
          autoFocus
          className={inputClass}
        />
      </div>
      <div>
        <FieldLabel>Link</FieldLabel>
        <input
          value={form.url}
          onChange={(event) => setForm({ ...form, url: event.target.value })}
          placeholder="https://example.com"
          type="text"
          inputMode="url"
          required
          className={inputClass}
        />
      </div>
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 px-4 py-2.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function ImpLinks() {
  const [links, setLinks] = useState<ImpLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState<ImpLink | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const load = useCallback(async (query: string) => {
    setError("");
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      const res = await fetch(`/api/imp${params.toString() ? `?${params}` : ""}`);
      if (res.status === 401) {
        setError("Sign in again to use Imp links.");
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Could not load links.");
        return;
      }
      const body = await res.json();
      setLinks(Array.isArray(body.links) ? body.links : []);
    } catch {
      setError("Could not load links.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    load(search);
  }, [load, search]);

  useEffect(() => {
    if (!editing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditing(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [editing]);

  const openCreate = () => {
    setForm(emptyForm());
    setFormError("");
    setShowForm(true);
    setEditing(null);
  };

  const openEdit = (link: ImpLink) => {
    setEditing(link);
    setEditForm({ title: link.title, url: link.url });
    setFormError("");
    setConfirmDeleteId(null);
    setShowForm(false);
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/imp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(body.error || "Could not save the link.");
        return;
      }
      setShowForm(false);
      setForm(emptyForm());
      setSearchInput("");
      setSearch("");
      await load("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch(`/api/imp/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(body.error || "Could not update the link.");
        return;
      }
      setEditing(null);
      await load(search);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/imp/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete the link.");
      return;
    }
    setConfirmDeleteId(null);
    setEditing(null);
    await load(search);
  };

  const emptyCopy = search ? "No links match that search." : "No links yet. Save one you want to revisit.";

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">Shortcuts</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Imp
          </h1>
          <p className="mt-1 text-sm text-zinc-500">Important titles and links to check later.</p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openCreate())}
          className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 lg:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Close" : "Add link"}
        </button>
      </header>

      <div className="relative min-w-0">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search titles and links"
          className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pr-3 pl-9 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-500"
        />
      </div>

      {showForm && (
        <section className="min-w-0 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">Save a link</h2>
          <LinkForm
            form={form}
            setForm={setForm}
            submitting={submitting}
            submitLabel="Save link"
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
          {formError && !editing && <p className="mt-3 text-sm text-red-500">{formError}</p>}
        </section>
      )}

      <section className="space-y-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50">
            Links
          </h2>
          <p className="text-sm text-zinc-500">
            {loading ? "Loading…" : `${links.length} link${links.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
            {error}
          </p>
        )}

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
          </div>
        ) : links.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
            <p className="text-sm text-zinc-500">{emptyCopy}</p>
            {!search && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                <Plus className="h-4 w-4" />
                Add a link
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-2.5">
            {links.map((link) => (
              <li
                key={link.id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start gap-2 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words text-zinc-900 dark:text-zinc-50">{link.title}</p>
                    <p className="mt-1 truncate text-xs text-zinc-500">{hostLabel(link.url)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${link.title}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Open
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(link)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {confirmDeleteId === link.id ? (
                      <span className="inline-flex items-center gap-2 px-1 text-xs">
                        <button
                          type="button"
                          onClick={() => handleDelete(link.id)}
                          className="min-h-11 font-medium text-red-600"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-11 font-medium text-zinc-500"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(link.id)}
                        aria-label={`Delete ${link.title}`}
                        className={cn(
                          "inline-flex h-11 w-9 items-center justify-center rounded-md text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                        )}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-imp-title"
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-4 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="edit-imp-title" className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  Edit link
                </h2>
                <p className="mt-0.5 text-sm text-zinc-500">{editing.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <LinkForm
              form={editForm}
              setForm={setEditForm}
              submitting={submitting}
              submitLabel="Save changes"
              onSubmit={handleEdit}
              onCancel={() => setEditing(null)}
            />
            {formError && <p className="mt-3 text-sm text-red-500">{formError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
