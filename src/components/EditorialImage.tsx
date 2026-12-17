'use client';

import { useState } from 'react';
import { Newspaper } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`relative w-full ${aspectClassName} bg-gradient-to-br from-[#EFE0AC] via-[#F7E9BC] to-[#E5CD87] border-b border-[#CEB36B] flex flex-col items-center justify-center p-6 text-center rounded-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Newspaper size={28} strokeWidth={1.25} className="text-[#7A6443] mb-2" aria-hidden="true" />
        <p className="font-silk italic text-sm text-[#4D3F2E] max-w-[28ch]">{alt}</p>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#EAD28C] rounded-none ${aspectClassName}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover rounded-none transition-transform duration-300 ease-out group-hover:scale-[1.025] ${className}`}
      />
    </div>
  );
}
