"use client";

import { useRef, useState } from "react";
import type { Locale } from "./locale";
import type { BriefBuilderCopy } from "./brief-builder-copy";
import styles from "./brief-builder.module.css";

const EMPTY = ["","","",""];
export default function BriefBuilder({locale, copy: t}:{locale:Locale;copy:BriefBuilderCopy}) {
  const [values,setValues]=useState<string[]>(EMPTY);
  const hasContent=values.some(value=>value.trim().length>0);
  const hasDraft=values.some(value=>value.length>0);
  const text=[t.fileTitle,"",...t.fields.flatMap((field,index)=>[field,values[index].trim(),""])].join("\n");
  const preview=useRef<HTMLTextAreaElement>(null);
  const revision=useRef(0);
  const copying=useRef(false);
  const [copyPending,setCopyPending]=useState(false);
  const [copyStatus,setCopyStatus]=useState<"idle"|"copied"|"manual">("idle");
  const resetCopy=()=>{revision.current++;setCopyStatus("idle");};
  const copyText=async()=>{
    if(!hasContent||copying.current)return;
    copying.current=true;
    setCopyPending(true);
    const attempt=++revision.current;
    setCopyStatus("idle");
    try {
      if(!navigator.clipboard?.writeText)throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      if(revision.current===attempt)setCopyStatus("copied");
    } catch {
      if(revision.current!==attempt)return;
      preview.current?.focus();
      preview.current?.select();
      setCopyStatus("manual");
    } finally {
      copying.current=false;
      setCopyPending(false);
    }
  };
  const download=()=>{
    if(!hasContent)return;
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
          onChange={event=>{resetCopy();setValues(previous=>previous.map((value,i)=>i===index?event.target.value:value));}}/>
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" data-brief-generate disabled={!hasContent} onClick={download}>{t.download}</button>
      <button type="button" data-brief-copy disabled={!hasContent||copyPending} aria-busy={copyPending} onClick={copyText}>{copyPending?t.copying:t.copy}</button>
      <button type="button" data-brief-clear disabled={!hasDraft} onClick={()=>{resetCopy();setValues([...EMPTY]);}}>{t.clear}</button>
    </div>
    {hasContent&&<label className={styles.preview}>{t.preview}
      <textarea ref={preview} data-brief-preview readOnly rows={6} value={text}/>
    </label>}
    <p className={styles.copyStatus} role="status" data-brief-copy-status>{copyStatus==="copied"?t.copied:copyStatus==="manual"?t.manualCopy:""}</p>
  </details>;
}
