"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { saveBusinessName } from "@/app/actions/business-name";

/**
 * Shown on an invoice when no business name is set, so the From line isn't
 * blank when the client opens it. Same amber notice as BusinessProfileBanner.
 */
export default function BusinessNamePrompt() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const result = await saveBusinessName(name);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    } catch {
      setError("Could not save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-medium">Add your business name before you send this</p>
      <p className="mt-1">
        It goes in the &ldquo;From&rdquo; line your client sees. You can add an
        address and tax ID in{" "}
        <Link href="/settings" className="font-semibold underline">
          Settings
        </Link>
        .
      </p>
      <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="quick-business-name" className="sr-only">
          Business name
        </label>
        <input
          id="quick-business-name"
          className="input sm:max-w-xs"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your business or your name"
          autoComplete="organization"
          maxLength={200}
          required
          disabled={saving}
        />
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
