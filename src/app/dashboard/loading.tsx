// Iteration 142: dashboard first load shows a skeleton, never a
// blank/error flash while auth and data settle.
export default function Loading() {
  return (
    <div className="wrap" style={{ padding: 60 }} aria-busy="true" aria-label="Loading dashboard">
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ height: 72, borderRadius: 16, background: "#f1f5f9", marginBottom: 14 }} />
      ))}
      <p style={{ color: "#64748b" }}>Loading…</p>
    </div>
  );
}
