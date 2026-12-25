import type { ViewProps } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { GlassSurface } from './glass-surface';

const cardStyles = tv({
  base: 'gap-0 shadow-card dark:shadow-none',
  variants: {
    size: {
      default: 'p-5',
      hero: 'p-5',
      plain: 'p-0',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export type CardProps = ViewProps &
  VariantProps<typeof cardStyles> & {
    className?: string;
    /** Explicit sheen override; defaults on for hero cards. */
    sheen?: boolean;
    variant?: 'glass' | 'raised' | 'sunken';
  };

export function Card({
  size = 'default',
  className,
  style,
  sheen,
  variant = 'glass',
  ...rest
}: CardProps) {
  const tier = size === 'hero' ? 'hero' : 'card';
  const radius = 'card';
  return (
    <GlassSurface
      {...rest}
      tier={tier}
      radius={radius}
      variant={variant}
      sheen={sheen ?? size === 'hero'}
      className={cardStyles({ size, class: className })}
      style={style}
    />
  );
}
