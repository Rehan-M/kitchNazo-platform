import Image from 'next/image';

export const BRAND_LOGO_SRC = '/brand/logo4.png';
export const BRAND_LOGO_ALT =
  'KitcheNazo logo — terracotta cooking pot with steam forming the letter N';

type BrandLogoProps = {
  /** Compact square for tight headers / sidebars */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Show only the mark in a fixed box, or a wider full lockup */
  variant?: 'mark' | 'full';
  className?: string;
  priority?: boolean;
};

const SIZE_MAP = {
  sm: { mark: 40, fullHeight: 48 },
  md: { mark: 52, fullHeight: 64 },
  lg: { mark: 64, fullHeight: 80 },
  xl: { mark: 80, fullHeight: 96 },
} as const;

export function BrandLogo({
  size = 'md',
  variant = 'mark',
  className = '',
  priority = false,
}: BrandLogoProps) {
  const dims = SIZE_MAP[size];

  if (variant === 'full') {
    return (
      <Image
        src={BRAND_LOGO_SRC}
        alt={BRAND_LOGO_ALT}
        width={dims.fullHeight * 3}
        height={dims.fullHeight}
        priority={priority}
        className={`w-auto object-contain ${className}`}
        style={{ height: dims.fullHeight }}
      />
    );
  }

  return (
    <Image
      src={BRAND_LOGO_SRC}
      alt={BRAND_LOGO_ALT}
      width={dims.mark}
      height={dims.mark}
      priority={priority}
      className={`object-contain ${className}`}
      style={{ width: dims.mark, height: dims.mark }}
    />
  );
}
