"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import { captureSrcSet, featuredCaptureSizes } from "./responsive-captures";
import Link from "next/link";
import type { FeaturedCopy, LocalizedFeaturedProject } from "./featured-showcase-data";
import styles from "./FeaturedShowcase.module.css";

export default function FeaturedShowcase({ projects, copy }: { projects: readonly LocalizedFeaturedProject[]; copy: FeaturedCopy }) {
  const [selected, setSelected] = useState<LocalizedFeaturedProject["id"]>("fitflow");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [hasSelected, setHasSelected] = useState(false);
  const previewRef = useRef<HTMLDialogElement>(null);
  const openPreview = () => {
    setPreviewOpen(true);
    if (previewRef.current && !previewRef.current.open) previewRef.current.showModal();
  };
  const closePreview = () => previewRef.current?.close();
  const project = projects.find((item) => item.id === selected) ?? projects[0];
  const srcSet = captureSrcSet(project.image);
  if (selected === "fitflow") {
    preload(project.image, { as: "image", imageSrcSet: srcSet, imageSizes: featuredCaptureSizes, fetchPriority: "high" });
  }

  return (
    <section className={styles.stage} aria-label={copy.choose} data-featured-showcase>
      <div className={styles.stageHead}>
        <span className={styles.stageEyebrow}>
          <span className={styles.signal} aria-hidden="true" />
          {copy.label}
        </span>
        <span className={styles.stageCounter} aria-live="polite">
          {selected === "fitflow" ? "01" : "02"} <span aria-hidden="true">/</span> 02
        </span>
      </div>

      <div className={styles.screen} data-active-project={selected} data-user-selected={hasSelected ? "true" : "false"}>
        {/* Native responsive image: static export has no runtime optimizer. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={project.id}
          src={project.image}
          srcSet={srcSet}
          alt={project.alt}
          width={1440}
          height={960}
          sizes={featuredCaptureSizes}
          className={styles.screenImage}
          fetchPriority={selected === "fitflow" ? "high" : "auto"}
          decoding={selected === "fitflow" ? "sync" : "async"}
          loading="eager"
        />
      </div>

      <div className={styles.projectDetails}>
        <div className={styles.detailsBody}>
          <span className={styles.indexLabel}>0{selected === "fitflow" ? "1" : "2"} — {copy.work}</span>
          <h2>{project.name}</h2>
          <p>{project.description}</p>
        </div>
        <div className={styles.detailsActions}>
          <Link className={styles.studyLink} href={project.href} prefetch={false}>
            {copy.view}<span aria-hidden="true">↗</span>
          </Link>
          <button className={styles.captureLink} type="button" onClick={openPreview}>
            {copy.capture}<span aria-hidden="true">⤢</span>
          </button>
        </div>
      </div>

      <div className={styles.stageFoot}>
        <div className={styles.switcher} role="group" aria-label={copy.choose}>
          {projects.map((item, index) => (
            <button
              type="button"
              key={item.id}
              onClick={() => { if (selected !== item.id) { setHasSelected(true); setSelected(item.id); } }}
              className={selected === item.id ? styles.switchActive : styles.switch}
              aria-pressed={selected === item.id}
              data-showcase-project={item.id}
            >
              <span className={styles.switchNumber}>0{index + 1}</span>{" "}
              <span className={styles.switchName}>{item.name}</span>
              <span className={styles.switchArrow} aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
        <div className={styles.stageMetadata}>
          <span>{project.stack}</span>
          <span>{project.imageNote}</span>
        </div>
        <p className={styles.proofNote}>{copy.note}</p>
      </div>
      <dialog ref={previewRef} className={styles.previewDialog}
        aria-label={project.name + " — " + copy.capture}
        onClose={() => setPreviewOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget) closePreview();
        }}>
        <div className={styles.previewDialogHeader}>
          <strong>{project.name}</strong>
          <div className={styles.previewDialogControls}>
            <a href={project.image} target="_blank" rel="noopener noreferrer">
              {copy.original}<span aria-hidden="true">↗</span>
            </a>
            <button type="button" onClick={closePreview}
              aria-label={copy.close}>{copy.close} <span aria-hidden="true">×</span></button>
          </div>
        </div>
        {previewOpen ? <Image unoptimized src={project.image} alt={project.alt}
          width={1440} height={960} sizes="(max-width: 900px) 90vw, 1040px"
          className={styles.previewDialogImage} /> : null}
        <p className={styles.previewDialogNote}>{project.imageNote}</p>
      </dialog>
    </section>
  );
}
