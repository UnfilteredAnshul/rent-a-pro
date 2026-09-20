"use client";

import { useState } from "react";
import { createAppeal, uploadProof } from "@/lib/db";

export default function AppealForm({
  reportId,
  terminationReason,
  onDone,
}: {
  reportId?: string;
  terminationReason?: string;
  onDone: () => void;
}) {
  const [explanation, setExplanation] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async () => {
    if (!explanation.trim() || !confirmed) return;
    setLoading(true);
    setError("");

    try {
      const proofUrls: string[] = [];
      for (const file of files.slice(0, 5)) {
        const url = await uploadProof(file);
        proofUrls.push(url);
      }

      await createAppeal({
        report_id: reportId,
        termination_reason: terminationReason,
        explanation,
        proof_urls: proofUrls,
      });
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit appeal");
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
            <p className="text-[13px] font-semibold text-amber-700 dark:text-amber-400">Important</p>
            <p className="mt-0.5 text-[12px] text-amber-600 dark:text-amber-500 leading-relaxed">
              Appeals without proper evidence and explanations will result in permanent account termination.
            </p>
          </div>
        </div>
      </div>

      {terminationReason && (
        <div className="rounded-xl border border-border p-3" style={{ background: "var(--color-muted)" }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Termination Reason</p>
          <p className="text-[13px] text-foreground">{terminationReason}</p>
        </div>
      )}

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Your Explanation
        </label>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Explain why the termination was unjustified. Provide context, evidence, and any supporting details..."
          rows={5}
          className="w-full ios-input resize-none"
        />
      </div>

      <div>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">
          Supporting Evidence (optional, max 5 files)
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
          I understand that false or insufficient appeals may result in permanent account termination.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-danger/10 border border-danger/20 p-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={!explanation.trim() || !confirmed || loading}
        onClick={handleSubmit}
        className="ios-btn-primary w-full disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {loading ? "Submitting..." : "Submit Appeal"}
      </button>
    </div>
  );
}
