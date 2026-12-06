"use client";

import { useState } from "react";
import type { Locale } from "./locale";
import styles from "./brief-builder.module.css";

const COPY = {
  en:{title:"Build your project brief",note:"Your draft stays in this page until you download it. No submission, account or tracking. Do not enter confidential information.",fields:["Product or business goal","Target users and platforms","Essential features","Timeline and budget (optional)"],download:"Download my brief",clear:"Clear draft",fileTitle:"Project brief"},
  ar:{title:"جهّز وصف مشروعك",note:"تبقى مسودتك في هذه الصفحة حتى تحمّلها. لا إرسال ولا حساب ولا تتبع. لا تدخل معلومات سرية.",fields:["هدف المنتج أو النشاط التجاري","المستخدمون والمنصات المستهدفة","الميزات الأساسية","المدة والميزانية (اختياري)"],download:"تحميل وصف مشروعي",clear:"مسح المسودة",fileTitle:"وصف المشروع"},
  tr:{title:"Proje özetinizi oluşturun",note:"Taslağınız indirilene kadar bu sayfada kalır. Gönderim, hesap veya takip yoktur. Gizli bilgi girmeyin.",fields:["Ürün veya işletme hedefi","Hedef kullanıcılar ve platformlar","Temel özellikler","Süre ve bütçe (isteğe bağlı)"],download:"Proje özetimi indir",clear:"Taslağı temizle",fileTitle:"Proje özeti"},
} as const;
const EMPTY = ["","","",""];
export default function BriefBuilder({locale}:{locale:Locale}) {
  const t=COPY[locale];
  const [values,setValues]=useState<string[]>(EMPTY);
  const hasContent=values.some(value=>value.trim().length>0);
  const download=()=>{
    if(!hasContent)return;
    const text=[t.fileTitle,"",...t.fields.flatMap((field,index)=>[field,values[index].trim(),""])].join("\n");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="my-project-brief-"+locale+".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <details className={styles.builder} data-brief-builder>
    <summary>{t.title}</summary>
    <p>{t.note}</p>
    <div className={styles.fields}>
      {t.fields.map((field,index)=><label key={index}>{field}
        <textarea rows={3} maxLength={1200} value={values[index]} data-brief-field={index}
          onChange={event=>setValues(previous=>previous.map((value,i)=>i===index?event.target.value:value))}/>
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" data-brief-generate disabled={!hasContent} onClick={download}>{t.download}</button>
      <button type="button" data-brief-clear disabled={!hasContent} onClick={()=>setValues([...EMPTY])}>{t.clear}</button>
    </div>
  </details>;
}
