"use client"; import { useEffect,useState } from "react";
export function HealthCheck(){const[h,setH]=useState<null|{campaigns:boolean;reviews:boolean;announcement:boolean}>(null);
useEffect(()=>{import("@/lib/store").then(m=>m.fetchPublicHealth()).then(setH).catch(()=>setH({campaigns:false,reviews:false,announcement:false}))},[]);
const row=(label:string,ok:boolean|undefined,note:string)=>(<div className="row" key={label}><div><b>{label}</b>
<div style={{color:"var(--gray)",fontSize:14}}>{note}</div></div>
<span className={ok===undefined?"badge gray":ok?"badge green":"badge amber"}>{ok===undefined?"Checking…":ok?"✔ OK":"Preview"}</span></div>);
return(<div className="panel" style={{marginTop:18}}><h3>🔎 Live self-test (from your browser)</h3>
{row("Public campaigns read",h?.campaigns,"Guests can read campaigns; demo/sample campaigns stay labelled.")}
{row("Public reviews read",h?.reviews,"Guests can read creator reviews.")}
{row("Server announcement config",h?.announcement,"Turns OK after the latest security rules are redeployed; device preview works meanwhile.")}
<p style={{color:"var(--gray)",fontSize:14,lineHeight:1.7}}>Private data (accounts, orders, messages) is never readable by guests — security rules deny it.</p></div>)}
