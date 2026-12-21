"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createGoalAction } from "@/app/actions/goals";
import { Alert, Field, SubmitButton, TextArea } from "@/components/ui/form";
import { MilestoneIcon } from "@/components/ui/MilestoneIcon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { INVESTMENT_OPTIONS, MILESTONES, RISK_DISCLOSURE, type InvestmentKey, type MilestoneKey } from "@/lib/constants";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/cn";
import type { FormState } from "@/lib/actions-util";

const STEPS = ["Milestone", "Title", "Story", "Target", "Allocation", "Date", "Cover", "Preview", "Publish"];
const stepOfField: Record<string, number> = { category: 1, title: 2, description: 3, targetAmount: 4, investmentCategory: 5, targetDate: 6, coverImage: 7 };

export function GoalWizard() {
  const [state, action] = useActionState(createGoalAction, {} as FormState);
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<MilestoneKey | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [target, setTarget] = useState("");
  const [invest, setInvest] = useState<InvestmentKey | "">("");
  const [date, setDate] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  // If the server rejects a field, jump back to the step that owns it.
  useEffect(() => {
    const first = Object.keys(state.fieldErrors ?? {}).map((k) => stepOfField[k]).filter(Boolean).sort()[0];
    if (first) setStep(first);
  }, [state]);

  const targetNum = Number(target);
  function validate(s: number): string | null {
    if (s === 1 && !category) return "Choose a milestone to continue.";
    if (s === 2 && title.trim().length < 3) return "Give your goal a title (at least 3 characters).";
    if (s === 3 && description.trim().length < 20) return "Tell your story in at least 20 characters.";
    if (s === 4 && (!Number.isInteger(targetNum) || targetNum < 5000)) return "Enter a target of at least ₦5,000 (whole naira).";
    if (s === 5 && !invest) return "Choose a financial category.";
    if (s === 6 && date && new Date(date).getTime() < Date.now() - 86_400_000) return "Pick a date in the future, or leave it blank.";
    return null;
  }
  function next() {
    const err = validate(step);
    setStepError(err);
    if (!err) setStep((s) => Math.min(9, s + 1));
  }
  const err = state.fieldErrors ?? {};
  const show = (n: number) => (step === n ? "block" : "hidden");
  const milestone = MILESTONES.find((m) => m.key === category);
  const investment = INVESTMENT_OPTIONS.find((o) => o.key === invest);

  return (
    <form
      action={action}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
          e.preventDefault();
          if (step < 9) next();
        }
      }}
      className="mx-auto max-w-2xl"
    >
      <div className="mb-6">
        <p className="text-sm text-charcoal-500">Step {step} of 9: <strong>{STEPS[step - 1]}</strong></p>
        <ProgressBar percent={(step / 9) * 100} className="mt-2" />
      </div>

      {state.error && <div className="mb-4"><Alert>{state.error}</Alert></div>}
      {stepError && <div className="mb-4"><Alert>{stepError}</Alert></div>}

      <div className="card p-5 sm:p-8">
        <section className={show(1)} aria-label="Milestone category">
          <h2 className="text-2xl font-semibold">What are you celebrating?</h2>
          <div role="radiogroup" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MILESTONES.map((m) => (
              <label key={m.key} className={cn("cursor-pointer rounded-xl border p-4 text-center transition-colors", category === m.key ? "border-forest-700 bg-forest-50" : "border-forest-900/10 hover:bg-forest-50/60")}>
                <input type="radio" name="category" value={m.key} checked={category === m.key} onChange={() => setCategory(m.key)} className="sr-only" />
                <MilestoneIcon name={m.key} className="mx-auto h-6 w-6 text-forest-700" />
                <span className="mt-2 block text-sm font-medium">{m.label}</span>
              </label>
            ))}
          </div>
          {err.category && <p role="alert" className="mt-2 text-xs text-red-600">{err.category}</p>}
        </section>

        <section className={show(2)} aria-label="Goal title">
          <h2 className="mb-5 text-2xl font-semibold">Name your goal</h2>
          <Field label="Goal title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. Victoria's Graduation Fund" error={err.title} />
        </section>

        <section className={show(3)} aria-label="Description">
          <h2 className="mb-5 text-2xl font-semibold">Tell your story</h2>
          <TextArea label="Why does this goal matter to you?" name="description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} hint={`${description.length}/1000`} error={err.description} />
        </section>

        <section className={show(4)} aria-label="Target amount">
          <h2 className="mb-5 text-2xl font-semibold">Set your target</h2>
          <Field label="Target amount (₦)" name="targetAmount" type="number" inputMode="numeric" min={5000} step={1} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="500000" hint={targetNum >= 5000 ? formatNaira(targetNum * 100) : "Minimum ₦5,000"} error={err.targetAmount} />
        </section>

        <section className={show(5)} aria-label="Financial category">
          <h2 className="text-2xl font-semibold">Where should it grow?</h2>
          <p className="mt-1 text-sm text-charcoal-500">This is a preference only for now. Nothing is bought yet.</p>
          <div role="radiogroup" className="mt-5 space-y-3">
            {INVESTMENT_OPTIONS.map((o) => (
              <label key={o.key} className={cn("block cursor-pointer rounded-xl border p-4", invest === o.key ? "border-forest-700 bg-forest-50" : "border-forest-900/10 hover:bg-forest-50/60")}>
                <input type="radio" name="investmentCategory" value={o.key} checked={invest === o.key} onChange={() => setInvest(o.key)} className="sr-only" />
                <span className="flex items-center justify-between gap-3">
                  <span className="font-medium">{o.label}</span>
                  <span className="text-xs text-gold-600">Risk: {o.risk}</span>
                </span>
                <span className="mt-1 block text-sm text-charcoal-500">{o.description}</span>
              </label>
            ))}
          </div>
          {err.investmentCategory && <p role="alert" className="mt-2 text-xs text-red-600">{err.investmentCategory}</p>}
          <p className="mt-4 rounded-xl bg-gold-300/20 p-3 text-xs text-charcoal-600">{RISK_DISCLOSURE}</p>
        </section>

        <section className={show(6)} aria-label="Target date">
          <h2 className="mb-5 text-2xl font-semibold">Target date (optional)</h2>
          <Field label="Complete by" name="targetDate" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={err.targetDate} />
        </section>

        <section className={show(7)} aria-label="Cover image">
          <h2 className="mb-5 text-2xl font-semibold">Add a cover image (optional)</h2>
          {preview && <img src={preview} alt="Cover preview" className="mb-4 h-48 w-full rounded-xl object-cover" />}
          <input
            type="file"
            name="coverImage"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && f.size > 2 * 1024 * 1024) {
                e.target.value = "";
                setPreview(null);
                setStepError("Image must be 2 MB or smaller.");
                return;
              }
              setStepError(null);
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
            className="block w-full text-sm file:mr-4 file:min-h-11 file:rounded-xl file:border-0 file:bg-forest-800 file:px-5 file:text-sm file:font-semibold file:text-white"
          />
          <p className="mt-2 text-xs text-charcoal-500">JPG, PNG or WebP, up to 2 MB.</p>
          {err.coverImage && <p role="alert" className="mt-1 text-xs text-red-600">{err.coverImage}</p>}
        </section>

        <section className={show(8)} aria-label="Preview">
          <h2 className="mb-5 text-2xl font-semibold">Preview your goal</h2>
          <div className="overflow-hidden rounded-2xl border border-forest-900/10">
            {preview ? <img src={preview} alt="" className="h-44 w-full object-cover" /> : (
              <div className="grid h-44 place-items-center bg-forest-800 text-gold-300">{category && <MilestoneIcon name={category} className="h-12 w-12" strokeWidth={1.5} />}</div>
            )}
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{milestone?.label}</p>
              <h3 className="mt-1 text-xl font-semibold">{title || "Untitled goal"}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-charcoal-600">{description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <dt className="text-charcoal-500">Target</dt><dd className="text-right font-medium">{targetNum ? formatNaira(targetNum * 100) : "-"}</dd>
                <dt className="text-charcoal-500">Allocation preference</dt><dd className="text-right font-medium">{investment?.label ?? "-"}</dd>
                <dt className="text-charcoal-500">Target date</dt><dd className="text-right font-medium">{date || "None"}</dd>
              </dl>
            </div>
          </div>
        </section>

        <section className={show(9)} aria-label="Publish">
          <h2 className="text-2xl font-semibold">Ready to publish</h2>
          <p className="mt-2 text-sm text-charcoal-600">
            Publishing creates a public page with a unique link that you can share. Anyone with the link can see your goal and contribute.
          </p>
          <p className="mt-4 rounded-xl bg-gold-300/20 p-3 text-xs text-charcoal-600">
            <strong>Test mode:</strong> payments are simulated and no real money moves. {RISK_DISCLOSURE}
          </p>
        </section>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button type="button" onClick={() => { setStepError(null); setStep((s) => Math.max(1, s - 1)); }} disabled={step === 1} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50 disabled:invisible">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
        {step < 9 ? (
          <button type="button" onClick={next} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest-800 px-6 text-sm font-semibold text-white hover:bg-forest-700">
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <SubmitButton variant="gold" pendingText="Publishing...">Publish goal</SubmitButton>
        )}
      </div>
    </form>
  );
}
