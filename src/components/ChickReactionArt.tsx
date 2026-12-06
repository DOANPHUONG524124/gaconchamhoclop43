import { useState } from 'react';
import { APP_IMAGES } from '../lib/assets';

interface ChickReactionArtProps {
  mood: 'correct' | 'retry' | 'wrong';
}

/**
 * Expressive Grade 4 visual reaction artwork for correct answers,
 * first-attempt gentle retry hints, and second-attempt explanations.
 */
export function ChickReactionArt({ mood }: ChickReactionArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (mood === 'correct') {
    return (
      <div
        data-testid="reaction-art-correct"
        className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-4 border-white shadow-[0_6px_0_#2E7D32] bg-[#DCFCE7] shrink-0 relative"
      >
        {!imgFailed ? (
          <img
            src={APP_IMAGES.chickTrophy}
            alt="Gà Con vui mừng chúc mừng em trả lời đúng"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="120" fill="#DCFCE7" />
            <circle cx="60" cy="64" r="34" fill="#FACC15" stroke="#CA8A04" strokeWidth="4" />
            <path d="M44 58 Q48 52 52 58" stroke="#133A42" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M68 58 Q72 52 76 58" stroke="#133A42" strokeWidth="4" fill="none" strokeLinecap="round" />
            <polygon points="54,66 66,66 60,76" fill="#F97316" />
          </svg>
        )}
      </div>
    );
  }

  if (mood === 'retry') {
    // Expressive custom 3D-style SVG of Gà Con thinking with a glowing golden hint bulb
    return (
      <div
        data-testid="reaction-art-retry"
        className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white shadow-[0_6px_0_#D97706] bg-gradient-to-b from-[#FEF9C3] to-[#FDE68A] shrink-0 flex items-center justify-center overflow-hidden"
        role="img"
        aria-label="Gà Con suy nghĩ cùng bóng đèn gợi ý để em trả lời lại lần 2"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {/* Soft sun glow */}
          <circle cx="92" cy="28" r="18" fill="#FEF08A" opacity="0.85" />
          {/* Hint lightbulb */}
          <circle cx="92" cy="26" r="11" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
          <path d="M88 37 H96 M89 41 H95" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M92 9 V13 M108 26 H104 M76 26 H80 M103 15 L100 18 M81 15 L84 18" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          {/* Chick tuft */}
          <path d="M52 34 Q48 22 57 28 Q62 18 65 30 Q72 24 68 35" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Chick body */}
          <ellipse cx="56" cy="74" rx="34" ry="33" fill="#FDE047" stroke="#CA8A04" strokeWidth="3.5" />
          <ellipse cx="47" cy="60" rx="14" ry="9" fill="#FEF9C3" opacity="0.65" />
          {/* Raised thinking wing */}
          <ellipse cx="26" cy="76" rx="10" ry="14" transform="rotate(20 26 76)" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
          <ellipse cx="84" cy="72" rx="11" ry="14" transform="rotate(-30 84 72)" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
          {/* Curious eyes */}
          <circle cx="44" cy="65" r="5.5" fill="#133A42" />
          <circle cx="42.5" cy="63" r="2" fill="#FFFFFF" />
          <circle cx="67" cy="65" r="5.5" fill="#133A42" />
          <circle cx="65.5" cy="63" r="2" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="36" cy="74" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
          <ellipse cx="75" cy="74" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
          {/* Little surprised "o" beak */}
          <ellipse cx="56" cy="75" rx="6" ry="5" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <circle cx="56" cy="75.5" r="2.2" fill="#9A3412" />
          {/* Question mark */}
          <text x="16" y="34" fontSize="22" fontWeight="800" fill="#D97706" fontFamily="sans-serif">?</text>
        </svg>
      </div>
    );
  }

  // Wrong after Attempt 2: Gentle encouraging Gà Con with open science book
  return (
    <div
      data-testid="reaction-art-wrong"
      className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white shadow-[0_6px_0_#E11D48] bg-gradient-to-b from-[#FFE4E6] to-[#FECDD3] shrink-0 flex items-center justify-center overflow-hidden"
      role="img"
      aria-label="Gà Con động viên em xem lời giải chi tiết"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        {/* Chick tuft */}
        <path d="M54 30 Q50 20 58 25 Q63 17 66 27" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Chick body */}
        <ellipse cx="60" cy="64" rx="31" ry="29" fill="#FDE047" stroke="#CA8A04" strokeWidth="3.5" />
        {/* Gentle encouraging eyebrows & eyes */}
        <path d="M40 52 L50 55" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M80 52 L70 55" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="48" cy="61" r="5" fill="#133A42" />
        <circle cx="46.5" cy="59.5" r="1.8" fill="#FFFFFF" />
        <circle cx="72" cy="61" r="5" fill="#133A42" />
        <circle cx="70.5" cy="59.5" r="1.8" fill="#FFFFFF" />
        {/* Cheeks */}
        <ellipse cx="40" cy="69" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.6" />
        <ellipse cx="80" cy="69" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.6" />
        {/* Warm gentle beak */}
        <polygon points="54,67 66,67 60,75" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
        {/* Open textbook at bottom */}
        <path d="M22 92 Q41 84 60 93 Q79 84 98 92 L95 110 Q77 103 60 110 Q43 103 25 110 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" strokeLinejoin="round" />
        <line x1="60" y1="93" x2="60" y2="110" stroke="#0284C7" strokeWidth="2.5" />
        {/* Little heart */}
        <path d="M96 30 C96 25 103 25 103 30 C103 35 96 39 96 39 C96 39 89 35 89 30 C89 25 96 25 96 30 Z" fill="#F43F5E" />
      </svg>
    </div>
  );
}
