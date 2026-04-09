import { Link } from 'react-router-dom';

type LogoSize = 'sm' | 'md' | 'lg';

interface LogoProps {
  size?: LogoSize;
  showText?: boolean;
  className?: string;
}

const imgSize: Record<LogoSize, string> = {
  sm: 'w-7 h-7',
  md: 'w-8 h-8 md:w-9 md:h-9',
  lg: 'w-11 h-11',
};

const textSize: Record<LogoSize, string> = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-3xl',
};

export default function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 group select-none ${className}`}
      aria-label="DramaIlie – Go to homepage"
    >
      <img
        src="/apple-icon.png"
        alt="DramaIlie"
        width={size === 'lg' ? 44 : size === 'sm' ? 28 : 36}
        height={size === 'lg' ? 44 : size === 'sm' ? 28 : 36}
        className={`${imgSize[size]} object-contain rounded-lg group-hover:scale-105 transition-transform duration-200 shrink-0`}
      />
      {showText && (
        <span className={`${textSize[size]} font-black tracking-tighter text-gray-900 dark:text-white group-hover:opacity-75 transition-opacity duration-200`}>
          DRAMAILIE
        </span>
      )}
    </Link>
  );
}
