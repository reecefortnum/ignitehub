"use client";
import Link from "next/link";
export default function Error({error,reset}:{error:Error&{digest?:string};reset:()=>void}) {
 return <main className="ih-state-shell"><span className="ih-state-code">OOPS</span><span className="eyebrow">A SMALL DETOUR</span><h1>That didn&apos;t <em>load.</em></h1><p>Something interrupted this screen. Your saved work should still be there.</p><div><button className="button button-primary" onClick={()=>reset()}>Try again ↻</button><Link className="ih-state-link" href="/dashboard">Back to workspace</Link></div>{error.digest&&<small className="ih-error-digest">Reference: {error.digest}</small>}</main>;
}
