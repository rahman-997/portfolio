"use client";

import { useState } from "react";
import type { Locale } from "./locale";
import type { BriefBuilderCopy } from "./brief-builder-copy";
import styles from "./brief-builder.module.css";

const EMPTY = ["","","",""];
export default function BriefBuilder({locale, copy: t}:{locale:Locale;copy:BriefBuilderCopy}) {
  const [values,setValues]=useState<string[]>(EMPTY);
  const hasContent=values.some(value=>value.trim().length>0);
  const hasDraft=values.some(value=>value.length>0);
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
      <button type="button" data-brief-clear disabled={!hasDraft} onClick={()=>setValues([...EMPTY])}>{t.clear}</button>
    </div>
  </details>;
}
