"use client";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
export default function P(){
 const {t}=useLang(); const [ref,setRef]=useState("");
 return (<section className="sec"><div className="wrap" style={{maxWidth:640}}>
  <h1>{t("lead69Title")}</h1><p style={{color:"var(--gray)",lineHeight:1.7}}>{t("lead69Sub")}</p>
  <p className="calm69">🔒 {t("own69")}</p>
  {ref ? <div className="ok" role="status">✅ {t("lead69Done")} <b>{ref}</b><br/>{t("lead69Note")}</div> :
  <form onSubmit={(e)=>{e.preventDefault();const f=new FormData(e.currentTarget);const id="BH-"+Math.random().toString(36).slice(2,8).toUpperCase();try{const k="bhuiyan-leads-private";const a=JSON.parse(localStorage.getItem(k)||"[]");a.push({id,at:new Date().toISOString(),name:f.get("name"),company:f.get("company"),contact:f.get("contact"),goal:f.get("goal"),budget:f.get("budget")});localStorage.setItem(k,JSON.stringify(a));}catch{} setRef(id);}}>
   <div className="field"><label className="lbl" htmlFor="n69">{t("lead69Name")}</label><input id="n69" name="name" required /></div>
   <div className="field"><label className="lbl" htmlFor="c69">{t("lead69Company")}</label><input id="c69" name="company" required /></div>
   <div className="field"><label className="lbl" htmlFor="w69">{t("lead69Contact")}</label><input id="w69" name="contact" required /></div>
   <div className="field"><label className="lbl" htmlFor="g69">{t("lead69Goal")}</label><textarea id="g69" name="goal" required rows={4} /></div>
   <div className="field"><label className="lbl" htmlFor="b69">{t("lead69Budget")}</label><input id="b69" name="budget" /></div>
   <button className="btn btn-purple" type="submit" style={{width:"100%"}}>{t("lead69Send")}</button>
   <p style={{color:"var(--gray)",fontSize:14}}>🔒 {t("lead69Note")}</p>
  </form>}
 </div></section>);
}
