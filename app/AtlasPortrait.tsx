import styles from "./ai-atlas.module.css";
import type { AtlasCopy } from "./experience/atlas-locale";

export default function AtlasPortrait({ copy: t }: { copy: AtlasCopy }) {
  return (
    <div className={styles.portraitView} role="img" aria-label={t.portraitAlt}>
                <svg viewBox="0 0 520 500" className={styles.portraitSvg} aria-hidden="true">
                  <defs>
                    <linearGradient id="portrait-contour" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#54e2ff" />
                      <stop offset=".58" stopColor="#1694d7" />
                      <stop offset="1" stopColor="#e6ad53" />
                    </linearGradient>
                    <clipPath id="portrait-mask">
                      <path d="M138 448 Q148 391 210 371 L226 335 C196 305 181 266 180 216 C179 111 217 66 261 66 C311 65 343 116 343 215 C343 264 327 306 299 336 L315 371 Q379 393 392 448Z" />
                    </clipPath>
                  </defs>
                  <path d="M138 448 Q148 391 210 371 L226 335 C196 305 181 266 180 216 C179 111 217 66 261 66 C311 65 343 116 343 215 C343 264 327 306 299 336 L315 371 Q379 393 392 448" fill="none" stroke="url(#portrait-contour)" strokeWidth="3" />
                  <g clipPath="url(#portrait-mask)">
                    {Array.from({ length: 64 }, (_, i) => (
                      <path key={i} d={"M100 " + (80 + i * 6) + " Q260 " + (28 + i * 6) + " 420 " + (80 + i * 6)} stroke="url(#portrait-contour)" strokeOpacity={.24 + (i % 5) * .09} fill="none" strokeWidth=".95" />
                    ))}
                  </g>
                  <path d="M260 94 Q251 183 261 304 M200 214 Q225 201 245 215 M277 215 Q302 199 326 213 M235 291 Q260 301 285 291" fill="none" stroke="#53dfff" strokeOpacity=".5" />
                  <circle cx="260" cy="254" r="160" fill="none" stroke="#53dfff" strokeOpacity=".09" strokeDasharray="2 12" />
                  <g className={styles.portraitSignals}>
                    {Array.from({ length: 22 }, (_, i) => {
                      const angle = (i * Math.PI * 2) / 22;
                      const radius = 187 + (i % 3) * 13;
                      return (
                        <circle
                          key={i}
                          cx={260 + Math.cos(angle) * radius}
                          cy={250 + Math.sin(angle) * radius}
                          r={i % 5 === 0 ? 2.7 : 1.4}
                          fill={i % 4 === 0 ? "#efc777" : "#50d6f5"}
                          opacity={i % 3 === 0 ? ".8" : ".35"}
                        />
                      );
                    })}
                  </g>
                </svg>
                <div className={styles.portraitCaption}>
                  <strong>{t.portraitTitle}</strong>
                  <span>{t.portraitDetail}</span>
                </div>
              </div>
  );
}
