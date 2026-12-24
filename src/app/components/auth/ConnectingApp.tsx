import type { ClientOrigin } from "../../../../lib/oauth-client-trust";

/**
 * Connect-mode pieces shared by sign-in, sign-up and "Allow access?":
 * who is asking, how much we can vouch for where it sends you back, and
 * where the person is in the three steps. Nothing connects until Allow.
 */

type Step = "login" | "review";

const STEPS: { id: Step | "back"; label: (app: string) => string }[] = [
  { id: "login", label: () => "Log in" },
  { id: "review", label: () => "Review access" },
  { id: "back", label: (app) => `Back to ${app}` },
];

function TrustBadge({ origin }: { origin: ClientOrigin }) {
  if (origin.trust === "known") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-deep">
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Known AI tool
      </span>
    );
  }
  if (origin.trust === "local") {
    return (
      <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-700">
        On this computer
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
      <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
        <path d="M8 1.5l7 12.5H1L8 1.5zm-.75 4.5v4h1.5V6h-1.5zm0 5.25v1.5h1.5v-1.5h-1.5z" />
      </svg>
      Unverified app
    </span>
  );
}

/** The app card above the form: "{app} is asking to connect", plus the steps. */
export function ConnectingAppBanner({
  appName,
  origin,
  step,
}: {
  appName: string;
  origin: ClientOrigin;
  step: Step;
}) {
  const initial = appName.trim().charAt(0).toUpperCase() || "A";
  const activeIndex = step === "login" ? 0 : 1;

  return (
    <section aria-label="Connection request" className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-base font-semibold text-gray-900"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">
            <span className="break-words">{appName}</span> is asking to connect
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-xs text-gray-600">
              {origin.returnHost ?? "Unknown address"}
            </span>
            <TrustBadge origin={origin} />
          </div>
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 min-[400px]:inline-flex">
          <span aria-hidden className="size-1.5 rounded-full bg-gray-400" />
          Not connected yet
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-3 text-xs">
        {STEPS.map((s, index) => {
          const done = index < activeIndex;
          const current = index === activeIndex;
          return (
            <li
              key={s.id}
              aria-current={current ? "step" : undefined}
              className="flex min-w-0 items-center gap-1.5"
            >
              <span
                aria-hidden
                className={
                  current
                    ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[0.6875rem] font-semibold text-white"
                    : done
                      ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[0.6875rem] font-semibold text-brand-deep ring-1 ring-brand-line"
                      : "flex size-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[0.6875rem] font-semibold text-gray-600"
                }
              >
                {done ? "✓" : index + 1}
              </span>
              <span className={current ? "truncate font-medium text-gray-900" : "truncate text-gray-600"}>
                {s.label(appName)}
              </span>
              {done ? <span className="sr-only">(done)</span> : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Reassurance under the sign-in form: the password never leaves this site. */
export function PasswordStaysHereNote({ appName }: { appName: string }) {
  return (
    <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-700">
      <p>
        <span className="font-semibold text-gray-900">Your password stays here.</span> You log in
        on Invoice Engine, not in {appName}. {appName} never sees your password and only gets
        access if you click Allow on the next screen.
      </p>
    </div>
  );
}
