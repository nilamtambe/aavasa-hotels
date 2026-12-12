'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function SafeImage({
  src,
  alt,
  fill = false,
  width,
  height,
  className = 'object-cover',
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && src.trim().length > 0;

  if (!validSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDE9DE] to-[#DFD8C8] text-[#183C32] p-6 text-center ${
          fill ? 'absolute inset-0 w-full h-full' : 'w-full h-full'
        }`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 opacity-60 mb-2" />
        <span className="font-serif text-sm font-medium text-[#242724] line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  const isLocal = validSrc && src.startsWith('/');

  if (!isLocal) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${fill ? 'absolute inset-0 w-full h-full' : 'w-full h-full'} ${className}`}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? 800}
      height={height ?? 600}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
