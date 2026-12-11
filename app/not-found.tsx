import Link from "next/link";
export default function NotFound() {
 return <main className="ih-state-shell"><span className="ih-state-code">404</span><span className="eyebrow">THIS PAGE IS OFF THE MAP</span><h1>Nothing to see <em>here.</em></h1><p>The page may have moved, or the link may no longer be available.</p><div><Link className="button button-primary" href="/dashboard">Back to workspace ↗</Link><Link className="ih-state-link" href="/">Go to home</Link></div></main>;
}
