import { useState } from 'react';

interface AvatarProps {
  src: string;
  name: string;
  className?: string;
}

export function Avatar({ src, name, className = 'w-10 h-10' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (failed || !src) {
    return (
      <div
        aria-label={name}
        className={`${className} rounded-full bg-electric-blue text-on-electric-blue font-headline font-bold text-sm flex items-center justify-center border border-electric-blue shrink-0 select-none`}
      >
        {initials || 'AM'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover border border-electric-blue shrink-0`}
    />
  );
}
