import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, View, type PressableProps, type ViewProps } from 'react-native';

import { AppIcon, icon } from './app-icon';
import { AppText } from './app-text';

export type ListGroupProps = ViewProps & {
  children: ReactNode;
  className?: string;
};

/** Grouped surface with hairline separators between rows. */
export function ListGroup({ children, className, ...rest }: ListGroupProps) {
  const items = Children.toArray(children);
  return (
    <View
      {...rest}
      className={[
        'overflow-hidden rounded-card border border-border bg-surface',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={[{ borderCurve: 'continuous' }, rest.style]}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <View className="h-px bg-border ms-4" /> : null}
          {child}
        </Fragment>
      ))}
    </View>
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
      <View className="flex-1 gap-0.5">
        <AppText role="label" tone={titleTone}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText role="caption" tone="muted">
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
        className={[
          'min-h-14 flex-row items-center gap-3 px-4 py-3',
          className,
        ]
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
      className={[
        'min-h-14 flex-row items-center gap-3 px-4 py-3 active:bg-surface-raised',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      {content}
    </Pressable>
  );
}
