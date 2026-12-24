
"use client"
import { FormEvent, useState } from "react";
import { useRouter } from 'next/navigation'

import { setAccountpassword } from "@/app/actions/account"
import { StatusBanner } from "@/app/components/StatusBanner";
export default function SetPasswordForm(){
    const router = useRouter()
    const [loading ,setLoading] = useState(false);
    const [message,setMessage] = useState<string|null>(null)
    const [error,setError] = useState<string|null>(null)


    async function onSubmit(e:FormEvent<HTMLFormElement>) {
            e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const newPassword = String(formData.get("newPassword")||"")
    const confirmNewPassword = String(formData.get("confirmNewPassword")||"")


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
try {
      await setAccountpassword( newPassword);

} catch {
    setError("Failed to change password.");
    setLoading(false);
    return;
}
      
      // The page swaps this form for "Change password" after the refresh, so
      // the confirmation travels in the URL and the page shows it.
      setLoading(false);
      router.replace("/settings?password=set");
      router.refresh()
    }
    return(
        <>
    <form onSubmit={onSubmit} className="space-y-4">
      {message && <StatusBanner variant="success">{message}</StatusBanner>}
      {error && <StatusBanner variant="error">{error}</StatusBanner>}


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
        {loading ? "Updating..." : "Set password"}
      </button>
    </form>
        </>
    )
}