import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { submitBusinessEnquiry } from "./actions";
import "./business.css";

type PublicBusiness={business_id:string;business_name:string;tagline:string;offer:string;price:string};
export default async function PublicBusinessPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{sent?:string;error?:string}>}) {
 const [{slug},query]=await Promise.all([params,searchParams]);
 const supabase=await createClient();
 const {data,error}=await supabase.rpc("get_public_business_page",{p_slug:slug});
 const business=(Array.isArray(data)?data[0]:data) as PublicBusiness|null;
 if(error||!business)notFound();
 return <main className="public-business-shell">
  <header className="public-business-nav"><Link href="/" className="public-business-brand">IGNITE<span>HUB</span></Link><span>INDEPENDENT BUSINESS</span></header>
  <section className="public-business-hero"><span className="public-business-eyebrow"><i/> OPEN FOR ENQUIRIES</span><h1>{business.business_name}</h1><p>{business.tagline}</p><div className="public-business-hero-mark">✦</div></section>
  <section className="public-business-content"><article className="public-offer-card"><span>THE OFFER</span><h2>What we can help with.</h2><p>{business.offer}</p><div className="public-price"><small>PRICING</small><strong>{business.price}</strong></div></article>
   <aside className="public-enquiry-card"><span>LET&apos;S TALK</span><h2>Make an enquiry.</h2><p>Tell us what you&apos;re looking for and the business will get back to you.</p>
    {query.sent&&<div className="public-form-success" role="status">Your enquiry has been sent. Thank you.</div>}
    {query.error&&<div className="public-form-error" role="alert">We couldn&apos;t send that just now. Please check your details and try again.</div>}
    <form action={submitBusinessEnquiry}><input type="hidden" name="slug" value={slug}/><label className="public-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label><label>Your name<input name="name" autoComplete="name" maxLength={100} required placeholder="Your name"/></label><label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label><label>What can we help with?<textarea name="message" rows={4} minLength={10} maxLength={2000} required placeholder="A little about what you need..."/></label><button type="submit">Send enquiry <span>↗</span></button></form><p className="public-data-note">Your details will be shared with {business.business_name} so they can respond, and stored in the IGNITEHUB enquiry inbox. Please don&apos;t include sensitive information.</p>
   </aside>
  </section>
  <footer className="public-business-footer"><span>{business.business_name}</span><small>Powered by IGNITEHUB</small></footer>
 </main>;
}
