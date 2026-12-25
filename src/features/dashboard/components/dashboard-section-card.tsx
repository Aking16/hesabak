import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';

export type DashboardSectionCardProps = {
  title: string;
  testID?: string;
  /** Optional trailing "View all" label; renders a 44-pt link when paired with `onViewAll`. */
  viewAllLabel?: string;
  onViewAll?: () => void;
  viewAllTestID?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Dashboard section container: one glass card with a heading row and a 12-pt
 * gap between the header and its content. An optional trailing link uses the
 * logical end edge and a mirrored chevron in RTL.
 */
export function DashboardSectionCard({
  title,
  testID,
  viewAllLabel,
  onViewAll,
  viewAllTestID,
  children,
  className,
}: DashboardSectionCardProps) {
  const hasViewAll = Boolean(viewAllLabel && onViewAll);

  return (
    <Card
      testID={testID}
      className={['mx-4 gap-3', className].filter(Boolean).join(' ')}>
      <View
        className={[
          'flex-row items-center justify-between gap-3',
          hasViewAll ? 'min-h-11' : 'min-h-7',
        ].join(' ')}>
        <AppText
          role="heading"
          accessibilityRole="header"
          className="min-w-0 flex-1">
          {title}
        </AppText>
        {hasViewAll && viewAllLabel && onViewAll ? (
          <Pressable
            testID={viewAllTestID}
            accessibilityRole="link"
            accessibilityLabel={viewAllLabel}
            onPress={onViewAll}
            className="min-h-11 min-w-11 flex-row items-center justify-end gap-1 px-1 active:opacity-70">
            <AppText
              role="label"
              tone="primary"
              className="font-vazir-semibold">
              {viewAllLabel}
            </AppText>
            <AppIcon
              name={icon('chevron.forward', 'chevron_right')}
              size={14}
              tone="primary"
              mirrorInRtl
            />
          </Pressable>
        ) : null}
      </View>
      {children}
    </Card>
  );
}
