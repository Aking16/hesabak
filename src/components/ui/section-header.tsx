import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from './app-text';

export type SectionHeaderProps = {
  title: string;
  action?: ReactNode;
  className?: string;
};

export function SectionHeader({ title, action, className }: SectionHeaderProps) {
  return (
    <View
      className={['flex-row items-center justify-between gap-3', className]
        .filter(Boolean)
        .join(' ')}>
      <AppText role="heading" accessibilityRole="header" className="flex-1">
        {title}
      </AppText>
      {action}
    </View>
  );
}
