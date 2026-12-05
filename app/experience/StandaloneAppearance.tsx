"use client";
import { useAppearance } from "./use-appearance";

export default function StandaloneAppearance({className}:{className:string}) {
  const {theme,changeTheme}=useAppearance("en");
  const label=theme==="dark"?"Switch to light theme":"Switch to dark theme";
  return <button type="button" className={className} data-standalone-theme onClick={changeTheme} aria-label={label} title={label}>
    <span aria-hidden="true">{theme==="dark"?"☀":"☾"}</span>
  </button>;
}
