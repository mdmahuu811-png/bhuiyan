// i295 branded auth first-paint: Suspense fallback mirrors the split
// login/signup shell with form skeleton bars, never mascot-on-blank.
export function AuthSkeleton295({ signup = false }: { signup?: boolean }) {
  return (
    <div className="auth auth295-skel" role="status" aria-busy="true" aria-label={signup ? "Loading sign up" : "Loading log in"}>
      <div className="auth-side auth295-side" aria-hidden="true">
        <img src="/api/img224/mascot?v=234" alt="" width={120} height={100} />
        <span className="auth295-bar auth295-bar-w" /><span className="auth295-bar auth295-bar-w auth295-bar-short" />
      </div>
      <div className="auth-form auth295-form" aria-hidden="true">
        <span className="auth295-brand"><img src="/api/img224/mascot?v=234" alt="" width={26} height={22} />Iftopia</span>
        <span className="auth295-bar auth295-bar-title" />
        <span className="auth295-bar" /><span className="auth295-field" />
        <span className="auth295-bar" /><span className="auth295-field" />
        {signup && <><span className="auth295-bar" /><span className="auth295-field" /></>}
        <span className="auth295-btn" />
      </div>
    </div>
  );
}
