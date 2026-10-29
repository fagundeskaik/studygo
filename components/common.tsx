"use client";
import Link from "next/link";
import { type ReactNode } from "react";
import { Code2, Zap } from "lucide-react";

export async function api<T>(url:string,data?:unknown):Promise<T>{const r=await fetch(url,data===undefined?{cache:"no-store"}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw new Error(result.error||"Não foi possível concluir. Tente novamente.");return result as T;}

export function Brand(){return <Link href="/" className="brand" aria-label="StudyGo início"><span className="brand-icon"><Code2 size={23}/></span>study<span>go</span><b>.</b></Link>;}

export function Mascot(){return <svg className="mascot" viewBox="0 0 320 280" aria-hidden="true"><ellipse cx="159" cy="253" rx="98" ry="12" fill="#162452" opacity=".1"/><path d="M78 116L39 79M238 112l42-37M117 224l-13 27m102-27 16 27" stroke="#172550" strokeWidth="19" strokeLinecap="round"/><rect x="73" y="56" width="173" height="177" rx="58" fill="#ceef63"/><path d="M108 57c14-38 60-44 83-7" fill="none" stroke="#172550" strokeWidth="8" strokeLinecap="round"/><rect x="92" y="92" width="133" height="78" rx="32" fill="#172550"/><path d="m117 118 13 12-13 12m79-24-13 12 13 12" fill="none" stroke="#ceef63" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><path d="M141 195q18 16 37 0" fill="none" stroke="#172550" strokeWidth="7" strokeLinecap="round"/><circle cx="265" cy="35" r="18" fill="#a5a0ff"/><path d="M41 184v22m-11-11h22" stroke="#a5a0ff" strokeWidth="6" strokeLinecap="round"/></svg>;}

export function Notice({children}:{children:ReactNode}){return <div className="notice" role="status">{children}</div>;}

export function Loading(){return <div className="loading"><span className="spinner"/>Preparando seu próximo passo…</div>;}

export function PageTitle({eyebrow,title,description}:{eyebrow:string;title:string;description:string}){return <div className="page-title"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;}

export function Stat({icon:Icon,label,value,detail,color}:{icon:typeof Zap;label:string;value:number;detail:string;color:string}){return <article className="stat-card"><span className={`stat-icon ${color}`}><Icon size={22}/></span><div><span>{label}</span><strong>{value}</strong><p>{detail}</p></div></article>;}
