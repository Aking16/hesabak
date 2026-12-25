import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, View, type PressableProps, type ViewProps } from 'react-native';

import { AppIcon, icon } from './app-icon';
import { AppText } from './app-text';
import { GlassSurface } from './glass-surface';

export type ListGroupProps = ViewProps & {
  children: ReactNode;
  className?: string;
  variant?: 'glass' | 'raised' | 'sunken';
};

/** Grouped frosted-glass surface with hairline separators between rows. */
export function ListGroup({ children, className, variant = 'glass', ...rest }: ListGroupProps) {
  const items = Children.toArray(children);
  return (
    <GlassSurface
      {...rest}
      tier="card"
      radius="card"
      variant={variant}
      className={className}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <View className="h-px bg-hairline ms-4" /> : null}
          {child}
        </Fragment>
      ))}
    </GlassSurface>
  );
}

export type ListRowProps = Omit<PressableProps, 'children' | 'style'> & {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  showChevron?: boolean;
  className?: string;
  titleTone?: 'default' | 'muted' | 'income' | 'expense' | 'transfer';
};

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  showChevron = false,
  className,
  onPress,
  titleTone = 'default',
  accessibilityLabel,
  ...rest
}: ListRowProps) {
  const content = (
    <>
      {leading}
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText role="row-title" tone={titleTone}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText role="meta" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing}
      {showChevron ? (
        <AppIcon
          name={icon('chevron.forward', 'chevron_right')}
          size={16}
          tone="muted"
          mirrorInRtl
        />
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View
        {...rest}
        accessible={Boolean(accessibilityLabel)}
        accessibilityLabel={accessibilityLabel}
        className={['min-h-14 flex-row items-center gap-3 px-4 py-3', className]
          .filter(Boolean)
          .join(' ')}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      {...rest}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      className={['min-h-14 flex-row items-center gap-3 px-4 py-3 active:bg-glass-raised', className]
        .filter(Boolean)
        .join(' ')}>
      {content}
    </Pressable>
  );
}
