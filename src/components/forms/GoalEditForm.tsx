"use client";

import { useActionState } from "react";
import { updateGoalAction } from "@/app/actions/goals";
import { Alert, Field, SubmitButton, TextArea } from "@/components/ui/form";
import { INVESTMENT_OPTIONS } from "@/lib/constants";
import type { FormState } from "@/lib/actions-util";

export function GoalEditForm({
  goal,
}: {
  goal: { id: string; title: string; description: string; targetNaira: number; investmentCategory: string; targetDate: string };
}) {
  const [s, action] = useActionState(updateGoalAction.bind(null, goal.id), {} as FormState);
  const e = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      {s.error && <Alert>{s.error}</Alert>}
      {s.message && <Alert tone="success">{s.message}</Alert>}
      <Field label="Goal title" name="title" defaultValue={goal.title} maxLength={80} error={e.title} />
      <TextArea label="Your story" name="description" defaultValue={goal.description} maxLength={1000} error={e.description} />
      <Field label="Target amount (₦)" name="targetAmount" type="number" min={5000} step={1} defaultValue={goal.targetNaira} error={e.targetAmount} />
      <div>
        <label htmlFor="f-investmentCategory" className="mb-1.5 block text-sm font-medium">Allocation preference</label>
        <select id="f-investmentCategory" name="investmentCategory" defaultValue={goal.investmentCategory} className="min-h-11 w-full rounded-xl border border-forest-900/15 bg-white px-4">
          {INVESTMENT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </div>
      <Field label="Target date (optional)" name="targetDate" type="date" defaultValue={goal.targetDate} error={e.targetDate} />
      <div>
        <label htmlFor="f-coverImage" className="mb-1.5 block text-sm font-medium">Replace cover image (optional)</label>
        <input id="f-coverImage" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-4 file:min-h-11 file:rounded-xl file:border-0 file:bg-forest-800 file:px-5 file:text-sm file:font-semibold file:text-white" />
        {e.coverImage && <p role="alert" className="mt-1 text-xs text-red-600">{e.coverImage}</p>}
      </div>
      <SubmitButton pendingText="Saving...">Save changes</SubmitButton>
    </form>
  );
}
