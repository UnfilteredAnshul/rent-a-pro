"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createReport, uploadProof } from "@/lib/db";

const CATEGORIES = [
  { id: "cheating", label: "Cheating / Boosting" },
  { id: "toxic", label: "Toxic Behavior" },
  { id: "account_sharing", label: "Account Sharing" },
  { id: "fake_profile", label: "Fake Profile" },
  { id: "no_show", label: "No Show" },
  { id: "harassment", label: "Harassment" },
  { id: "other", label: "Other" },
];

export default function ReportForm({
  reportedId,
  reportedName,
  onDone,
}: {
  reportedId: string;
  reportedName: string;
  onDone: () => void;
}) {
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    if (!category || !title.trim() || !description.trim() || !confirmed) return;
    setLoading(true);
    setError("");

    try {
      const proofUrls: string[] = [];
      for (const file of files.slice(0, 5)) {
        const url = await uploadProof(file);
        proofUrls.push(url);
      }

      await createReport({
        reported_id: reportedId,
        category,
        title,
        description,
        proof_urls: proofUrls,
      });
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3.5">
        <div className="flex items-start gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" className="mt-0.5 shrink-0">
            <path d="M12 9v4m0 4h.01M10.29 3.86l-8.6 14.86A1 1 0 002.54 20h17.92a1 1 0 00.85-1.28l-8.6-14.86a1 1 0 00-1.72 0z" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div>
            <p className="text-[13px] font-semibold text-amber-700 dark:text-amber-400">Warning</p>
            <p className="mt-0.5 text-[12px] text-amber-600 dark:text-amber-500 leading-relaxed">
              False reports will result in account termination. Only submit reports for genuine issues.
            </p>
          </div>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Reporting {reportedName}
        </label>
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
          Category
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-lg px-3 py-2 text-[13px] font-medium text-left ios-pressable ${
                category === c.id
                  ? "bg-primary/10 text-primary border border-primary/30"
                  : "text-muted-foreground border border-border"
              }`}
              style={category !== c.id ? { background: "var(--color-muted)" } : undefined}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Brief summary of the issue"
          className="w-full ios-input"
          maxLength={100}
        />
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what happened in detail..."
          rows={4}
          className="w-full ios-input resize-none"
        />
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Proof / Screenshots (optional, max 5)
        </label>
        <input
          type="file"
          accept="image/*,.pdf"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 5))}
          className="w-full ios-input text-sm"
        />
        {files.length > 0 && (
          <p className="text-[11px] text-muted-foreground mt-1">{files.length} file(s) selected</p>
        )}
      </div>

      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 accent-primary"
        />
        <span className="text-[13px] text-muted-foreground">
          I confirm this report is accurate and I understand that false reports may result in account termination.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={!category || !title.trim() || !description.trim() || !confirmed || loading}
        onClick={handleSubmit}
        className="ios-btn-primary w-full disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {loading ? "Submitting..." : "Submit Report"}
      </button>
    </div>
  );
}
