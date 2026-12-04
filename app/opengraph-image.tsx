import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export const alt = "Abdulrahman Hajar — Frontend Engineer, UI/UX Designer and Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{display:"flex",flexDirection:"column",width:"100%",height:"100%",padding:"48px 64px",background:"#1D1D1D",color:"#F7F3E8",justifyContent:"space-between"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #655D55",paddingBottom:24}}>
        <div style={{display:"flex",alignItems:"center",gap:18}}>
          <svg width="68" height="68" viewBox="0 0 128 128"><rect width="128" height="128" rx="23" fill="#262626"/><path fill="#F7F3E8" fillRule="evenodd" d="M28 26H73L101 54L73 82H62L98 104H69L46 83V104H28Z M46 43V65H66L77 54L66 43Z"/><path fill="#F1B4A5" d="M92 23H104V35H92Z"/></svg>
          <div style={{display:"flex",flexDirection:"column",gap:6}}><span style={{fontSize:22,fontWeight:700}}>Abdulrahman Hajar</span><span style={{fontSize:15,color:"#C7BFB2",letterSpacing:2}}>ENG.RAHMAN / ISTANBUL</span></div>
        </div>
        <span style={{fontSize:16,color:"#F1B4A5",letterSpacing:3}}>SELECTED WORK</span>
      </div>
      <div style={{display:"flex",flexDirection:"column",borderLeft:"6px solid #F1B4A5",paddingLeft:30,gap:12}}>
        <span style={{fontSize:70,fontWeight:700,letterSpacing:-3}}>Distinctive interfaces.</span>
        <span style={{fontSize:65,fontWeight:700,letterSpacing:-3,color:"#F1B4A5"}}>Thoughtful engineering.</span>
        <span style={{fontSize:25,color:"#C7BFB2",marginTop:15}}>Frontend · UI/UX · Full-stack development</span>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid #655D55",paddingTop:22}}>
        <span style={{fontSize:19,letterSpacing:1}}>REACT / NEXT.JS / TYPESCRIPT</span><span style={{fontSize:20,color:"#F1B4A5"}}>github.com/rahman-997</span>
      </div>
    </div>,size);
}
