// i401m chat loading is a visible shell, never white blank.
export default function ChatLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading Iftopia AI" style={{ padding: 20 }}>
      <div className="skel314" aria-hidden="true"><i className="w40" /><i className="w70" /><i /><i className="w40" /></div>
      <p style={{ color: "var(--gray)" }}>Loading Iftopia AI…</p>
    </div>
  );
}
