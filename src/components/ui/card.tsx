import { View, type ViewProps } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

const cardStyles = tv({
  base: 'bg-surface border border-border dark:shadow-none',
  variants: {
    size: {
      default: 'rounded-card p-4 shadow-card',
      hero: 'rounded-hero p-5 shadow-card',
      plain: 'rounded-card p-0',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export type CardProps = ViewProps &
  VariantProps<typeof cardStyles> & {
    className?: string;
  };

export function Card({ size = 'default', className, style, ...rest }: CardProps) {
  return (
    <View
      {...rest}
      className={cardStyles({ size, class: className })}
      style={[{ borderCurve: 'continuous' }, style]}
    />
  );
}
