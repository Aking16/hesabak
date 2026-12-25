import { View, type ViewProps } from 'react-native';

import { AppIcon, IconTile, type AppIconName } from './app-icon';
import { AppText } from './app-text';
import { Button } from './button';

export type EmptyStateProps = {
  icon: AppIconName;
  message: string;
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'primary' | 'income' | 'expense' | 'warning' | 'neutral';
  /** Tighter padding and a smaller glyph for empty states nested in cards. */
  compact?: boolean;
  testID?: string;
  actionTestID?: string;
  className?: string;
};

export function EmptyState({
  icon,
  message,
  title,
  actionLabel,
  onAction,
  tone = 'primary',
  compact = false,
  testID,
  actionTestID,
  className,
}: EmptyStateProps) {
  return (
    <View
      testID={testID}
      className={[
        'items-center justify-center',
        compact ? 'gap-2 px-2 py-4' : 'gap-3 px-6 py-10',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      <IconTile icon={icon} tone={tone} size={compact ? 'md' : 'lg'} />
      {title ? (
        <AppText role={compact ? 'heading' : 'title'} align="center">
          {title}
        </AppText>
      ) : null}
      <AppText role={compact ? 'meta' : 'body'} tone="muted" align="center">
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Button onPress={onAction} testID={actionTestID} className="mt-2">
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

export type ErrorStateProps = {
  message: string;
  retryLabel: string;
  onRetry: () => void;
  title?: string;
  className?: string;
};

export function ErrorState({ message, retryLabel, onRetry, title, className }: ErrorStateProps) {
  return (
    <View
      accessibilityRole="alert"
      className={['items-center justify-center gap-3 px-6 py-10', className]
        .filter(Boolean)
        .join(' ')}>
      <IconTile icon={{ ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' }} tone="expense" size="lg" />
      {title ? (
        <AppText role="title" align="center">
          {title}
        </AppText>
      ) : null}
      <AppText role="body" tone="muted" align="center">
        {message}
      </AppText>
      <Button variant="secondary" onPress={onRetry} className="mt-2">
        {retryLabel}
      </Button>
    </View>
  );
}

export type SkeletonProps = ViewProps & {
  width?: number | `${number}%`;
  height?: number;
  radius?: 'chip' | 'card' | 'control' | 'pill';
  className?: string;
};

const RADIUS_CLASS = {
  chip: 'rounded-chip',
  card: 'rounded-card',
  control: 'rounded-control',
  pill: 'rounded-pill',
} as const;

/** Static placeholder block matching the final layout; avoids infinite shimmer. */
export function Skeleton({ width = '100%', height = 16, radius = 'chip', className, style, ...rest }: SkeletonProps) {
  return (
    <View
      {...rest}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={['bg-glass-sunken', RADIUS_CLASS[radius], className].filter(Boolean).join(' ')}
      style={[{ width, height }, style]}
    />
  );
}

export type EmptyStateGlyphProps = { icon: AppIconName };

export function StateGlyph({ icon }: EmptyStateGlyphProps) {
  return <AppIcon name={icon} size={24} tone="primary" />;
}
