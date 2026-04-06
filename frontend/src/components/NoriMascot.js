import React from "react";

export function NoriMascot({ size = 80, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Body */}
      <ellipse cx="60" cy="68" rx="34" ry="36" fill="#F8F9FA"/>
      <ellipse cx="60" cy="68" rx="34" ry="36" stroke="#E2E8F0" strokeWidth="1.5"/>
      
      {/* Head */}
      <circle cx="60" cy="48" r="30" fill="white" stroke="#E2E8F0" strokeWidth="1.5"/>
      
      {/* Ears */}
      <circle cx="38" cy="24" r="12" fill="#1E293B"/>
      <circle cx="38" cy="24" r="7" fill="#334155"/>
      <circle cx="82" cy="24" r="12" fill="#1E293B"/>
      <circle cx="82" cy="24" r="7" fill="#334155"/>
      
      {/* Eye patches */}
      <ellipse cx="47" cy="46" rx="11" ry="9" fill="#1E293B" transform="rotate(-8 47 46)"/>
      <ellipse cx="73" cy="46" rx="11" ry="9" fill="#1E293B" transform="rotate(8 73 46)"/>
      
      {/* Eyes */}
      <circle cx="48" cy="45" r="5" fill="white"/>
      <circle cx="72" cy="45" r="5" fill="white"/>
      <circle cx="49.5" cy="44" r="2.5" fill="#1E293B"/>
      <circle cx="73.5" cy="44" r="2.5" fill="#1E293B"/>
      {/* Eye sparkles */}
      <circle cx="50.5" cy="43" r="1" fill="white"/>
      <circle cx="74.5" cy="43" r="1" fill="white"/>
      
      {/* Nose */}
      <ellipse cx="60" cy="53" rx="4" ry="2.5" fill="#1E293B"/>
      
      {/* Mouth - gentle smile */}
      <path d="M54 57 Q60 62 66 57" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      
      {/* Blush */}
      <ellipse cx="40" cy="54" rx="5" ry="3" fill="#FECDD3" opacity="0.6"/>
      <ellipse cx="80" cy="54" rx="5" ry="3" fill="#FECDD3" opacity="0.6"/>
      
      {/* Scarf */}
      <path d="M36 66 Q60 76 84 66" stroke="#6366F1" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M36 66 Q60 72 84 66" fill="#818CF8" opacity="0.3"/>
      
      {/* Belly patch */}
      <ellipse cx="60" cy="82" rx="16" ry="14" fill="#F1F5F9"/>
      
      {/* Arms */}
      <ellipse cx="30" cy="76" rx="8" ry="12" fill="#1E293B" transform="rotate(15 30 76)"/>
      <ellipse cx="90" cy="76" rx="8" ry="12" fill="#1E293B" transform="rotate(-15 90 76)"/>
      
      {/* Feet */}
      <ellipse cx="46" cy="100" rx="10" ry="6" fill="#1E293B"/>
      <ellipse cx="74" cy="100" rx="10" ry="6" fill="#1E293B"/>
      
      {/* Paw pads */}
      <ellipse cx="46" cy="101" rx="5" ry="3" fill="#475569" opacity="0.5"/>
      <ellipse cx="74" cy="101" rx="5" ry="3" fill="#475569" opacity="0.5"/>
    </svg>
  );
}

export function NoriWaving({ size = 80, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Body */}
      <ellipse cx="60" cy="68" rx="34" ry="36" fill="#F8F9FA"/>
      <ellipse cx="60" cy="68" rx="34" ry="36" stroke="#E2E8F0" strokeWidth="1.5"/>
      
      {/* Head */}
      <circle cx="60" cy="48" r="30" fill="white" stroke="#E2E8F0" strokeWidth="1.5"/>
      
      {/* Ears */}
      <circle cx="38" cy="24" r="12" fill="#1E293B"/>
      <circle cx="38" cy="24" r="7" fill="#334155"/>
      <circle cx="82" cy="24" r="12" fill="#1E293B"/>
      <circle cx="82" cy="24" r="7" fill="#334155"/>
      
      {/* Eye patches */}
      <ellipse cx="47" cy="46" rx="11" ry="9" fill="#1E293B" transform="rotate(-8 47 46)"/>
      <ellipse cx="73" cy="46" rx="11" ry="9" fill="#1E293B" transform="rotate(8 73 46)"/>
      
      {/* Eyes - happy squint */}
      <path d="M42 44 Q48 40 54 44" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M66 44 Q72 40 78 44" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
      
      {/* Nose */}
      <ellipse cx="60" cy="53" rx="4" ry="2.5" fill="#1E293B"/>
      
      {/* Mouth - big smile */}
      <path d="M52 56 Q60 64 68 56" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      
      {/* Blush */}
      <ellipse cx="40" cy="54" rx="6" ry="3.5" fill="#FECDD3" opacity="0.7"/>
      <ellipse cx="80" cy="54" rx="6" ry="3.5" fill="#FECDD3" opacity="0.7"/>
      
      {/* Scarf */}
      <path d="M36 66 Q60 76 84 66" stroke="#6366F1" strokeWidth="5" strokeLinecap="round" fill="none"/>
      
      {/* Belly patch */}
      <ellipse cx="60" cy="82" rx="16" ry="14" fill="#F1F5F9"/>
      
      {/* Left arm */}
      <ellipse cx="30" cy="76" rx="8" ry="12" fill="#1E293B" transform="rotate(15 30 76)"/>
      
      {/* Right arm - waving */}
      <ellipse cx="96" cy="56" rx="8" ry="12" fill="#1E293B" transform="rotate(-40 96 56)"/>
      
      {/* Feet */}
      <ellipse cx="46" cy="100" rx="10" ry="6" fill="#1E293B"/>
      <ellipse cx="74" cy="100" rx="10" ry="6" fill="#1E293B"/>
    </svg>
  );
}

export function NoriSmall({ size = 32, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="20" cy="20" r="16" fill="white" stroke="#E2E8F0" strokeWidth="1"/>
      {/* Ears */}
      <circle cx="10" cy="8" r="5" fill="#1E293B"/>
      <circle cx="30" cy="8" r="5" fill="#1E293B"/>
      {/* Eye patches */}
      <ellipse cx="15" cy="19" rx="5" ry="4" fill="#1E293B"/>
      <ellipse cx="25" cy="19" rx="5" ry="4" fill="#1E293B"/>
      {/* Eyes */}
      <circle cx="15.5" cy="18.5" r="2" fill="white"/>
      <circle cx="25.5" cy="18.5" r="2" fill="white"/>
      <circle cx="16" cy="18" r="1" fill="#1E293B"/>
      <circle cx="26" cy="18" r="1" fill="#1E293B"/>
      {/* Nose */}
      <ellipse cx="20" cy="22" rx="2" ry="1.2" fill="#1E293B"/>
      {/* Smile */}
      <path d="M17 24 Q20 27 23 24" stroke="#1E293B" strokeWidth="0.8" strokeLinecap="round" fill="none"/>
      {/* Blush */}
      <circle cx="12" cy="22" r="2" fill="#FECDD3" opacity="0.5"/>
      <circle cx="28" cy="22" r="2" fill="#FECDD3" opacity="0.5"/>
    </svg>
  );
}
