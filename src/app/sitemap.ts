import type { MetadataRoute } from "next"; import { creators, campaigns } from "@/lib/data";
export default function sitemap(): MetadataRoute.Sitemap { const base="https://bhuiyan-peach.vercel.app";
 const routes=["","/creators","/campaigns","/categories","/blog","/help","/hire-creator","/get-sponsor","/calculator","/trust","/about","/contact","/terms","/privacy","/login","/signup"];
 return [...routes.map(r=>({url:base+r})),...creators.map(c=>({url:`${base}/${c.username}`})),...campaigns.map(c=>({url:`${base}/campaigns/${c.id}`}))]; }