"use client";

import { FormEvent, useState } from "react";
import { StatusBanner } from "@/app/components/StatusBanner";
import { authClient } from "../../../../../lib/auth-client";

export default function ChangePasswordForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmNewPassword = String(formData.get("confirmNewPassword") || "");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("New password and confirm password do not match.");
      setLoading(false);
      return;
    }

    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });

    if (error) {
      setError(error.message || "Failed to change password.");
      setLoading(false);
      return;
    }

    setMessage("Password changed. Your other devices and any connected AI apps were logged out.");
    setLoading(false);
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {message && <StatusBanner variant="success">{message}</StatusBanner>}
      {error && <StatusBanner variant="error">{error}</StatusBanner>}

      <div>
        <label className="field-label" htmlFor="currentPassword">
          Current password
        </label>
        <input
          id="currentPassword"
          className="input"
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </div>

      <div>
        <label className="field-label" htmlFor="newPassword">
          New password
        </label>
        <input
          id="newPassword"
          className="input"
          type="password"
          name="newPassword"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </div>

      <div>
        <label className="field-label" htmlFor="confirmNewPassword">
          Confirm new password
        </label>
        <input
          id="confirmNewPassword"
          className="input"
          type="password"
          name="confirmNewPassword"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </div>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Updating..." : "Change password"}
      </button>
    </form>
  );
}