import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
// i224 rounds101-115: route loading is a small in-flow mark,
// never the full-screen splash (that replayed on navigation
// and read as the site being stuck). Entry/refresh splash
// stays in the root-layout gate only.
export default function Loading() {
  return (
    <div className="ifto224-route" aria-busy="true" role="status" aria-label="Loading Iftopia">
      <img src={MASCOT_FINAL178} alt="" width={72} height={58} />
    </div>
  );
}
