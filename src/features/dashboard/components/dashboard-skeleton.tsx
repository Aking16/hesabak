import { Fragment } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Skeleton } from '@/components/ui/states';

import {
  DASHBOARD_CONTENT_GAP,
  DASHBOARD_CONTENT_TOP_PADDING,
  getDashboardBottomScrollPadding,
} from '../helpers/dashboard-layout';

export type DashboardSkeletonProps = {
  loadingLabel: string;
};

/** Placeholder bar centered in the line box of the matching typography role. */
function TextLine({
  width,
  fontSize,
  lineHeight,
}: {
  width: number | `${number}%`;
  fontSize: number;
  lineHeight: number;
}) {
  return (
    <View style={{ minHeight: lineHeight, justifyContent: 'center' }}>
      <Skeleton width={width} height={fontSize} />
    </View>
  );
}

/**
 * Static first-load skeleton mirroring the loaded dashboard one-to-one: same
 * band gaps (24), card padding (20), 44-pt rail and rows (56-pt minimum), row
 * counts, line boxes, and bottom scroll padding.
 */
export function DashboardSkeleton({ loadingLabel }: DashboardSkeletonProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      testID="dashboard-loading"
      accessibilityLabel={loadingLabel}
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        gap: DASHBOARD_CONTENT_GAP,
        paddingTop: DASHBOARD_CONTENT_TOP_PADDING,
        paddingBottom: getDashboardBottomScrollPadding(insets.bottom),
      }}>
      {/* Band 1: hero total card + active account rows card */}
      <View className="gap-3">
        <View className="mx-4 gap-1.5 rounded-card border border-hairline bg-glass p-5">
          <TextLine width="32%" fontSize={13} lineHeight={20} />
          <View
            className="flex-row items-center gap-2"
            style={{ minHeight: 52 }}>
            <Skeleton width="62%" height={40} radius="chip" />
            <Skeleton width="14%" height={24} radius="control" />
          </View>
        </View>
        <View className="mx-4 overflow-hidden rounded-card border border-hairline bg-glass">
          {[0, 1, 2].map((row) => (
            <Fragment key={row}>
              {row > 0 ? <View className="ms-5 h-px bg-hairline" /> : null}
              <View className="min-h-14 flex-row items-center gap-3 px-5 py-3">
                <Skeleton width={40} height={40} radius="control" />
                <View className="min-w-0 flex-1 gap-0.5">
                  <TextLine width="48%" fontSize={15} lineHeight={22} />
                  <TextLine width="28%" fontSize={13} lineHeight={20} />
                </View>
                <View
                  className="justify-center"
                  style={{ minHeight: 24 }}>
                  <Skeleton width={84} height={16} />
                </View>
              </View>
            </Fragment>
          ))}
        </View>
      </View>

      {/* Band 2: 44-pt segmented rail + two totals + full-width net tile */}
      <View className="gap-3 px-4">
        <Skeleton height={44} radius="pill" />
        <View className="gap-3 rounded-card border border-hairline bg-glass p-5">
          <View className="flex-row flex-wrap items-stretch gap-3">
            {[0, 1].map((column) => (
              <View key={column} className="min-w-24 flex-1 gap-1">
                <TextLine width="45%" fontSize={12} lineHeight={18} />
                <TextLine width="80%" fontSize={16} lineHeight={24} />
              </View>
            ))}
          </View>
          <View className="gap-1 rounded-control border border-hairline bg-glass-sunken px-3.5 py-3">
            <TextLine width="22%" fontSize={12} lineHeight={18} />
            <TextLine width="42%" fontSize={18} lineHeight={28} />
          </View>
        </View>
      </View>

      {/* Band 3: slim Plan & due header card + Budgets, Due, Debts cards */}
      <View className="gap-4">
        <View className="mx-4 rounded-card border border-hairline bg-glass px-5 py-3">
          <TextLine width="34%" fontSize={18} lineHeight={28} />
        </View>

        <View className="gap-4">
          {/* Budgets card */}
          <View className="mx-4 gap-3 rounded-card border border-hairline bg-glass p-5">
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <TextLine width="34%" fontSize={18} lineHeight={28} />
              <View
                className="justify-center"
                style={{ minHeight: 22 }}>
                <Skeleton width={56} height={14} />
              </View>
            </View>
            <View className="gap-1">
              {[0, 1].map((row) => (
                <Fragment key={row}>
                  {row > 0 ? <View className="h-px bg-hairline" /> : null}
                  <View className="min-h-14 gap-2.5 py-3">
                    <View className="flex-row items-center gap-3">
                      <Skeleton width={36} height={36} radius="control" />
                      <View className="min-w-0 flex-1 gap-0.5">
                        <TextLine width="50%" fontSize={15} lineHeight={22} />
                        <TextLine width="40%" fontSize={13} lineHeight={20} />
                      </View>
                      <Skeleton width={64} height={22} radius="pill" />
                    </View>
                    <Skeleton height={8} radius="pill" />
                    <TextLine width="30%" fontSize={12} lineHeight={18} />
                  </View>
                </Fragment>
              ))}
            </View>
          </View>

          {/* Due card */}
          <View className="mx-4 gap-3 rounded-card border border-hairline bg-glass p-5">
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <TextLine width="56%" fontSize={18} lineHeight={28} />
              <View
                className="justify-center"
                style={{ minHeight: 22 }}>
                <Skeleton width={56} height={14} />
              </View>
            </View>
            <View className="gap-1">
              {[0, 1].map((row) => (
                <Fragment key={row}>
                  {row > 0 ? <View className="h-px bg-hairline" /> : null}
                  <View className="min-h-14 gap-3 py-3">
                    <View className="flex-row items-start gap-3">
                      <Skeleton width={40} height={40} radius="control" />
                      <View className="min-w-0 flex-1 gap-0.5">
                        <TextLine width="55%" fontSize={15} lineHeight={22} />
                        <TextLine width="70%" fontSize={13} lineHeight={20} />
                        <TextLine width="45%" fontSize={13} lineHeight={20} />
                        <TextLine width="38%" fontSize={13} lineHeight={20} />
                      </View>
                      <View
                        className="justify-center"
                        style={{ minHeight: 24 }}>
                        <Skeleton width={72} height={16} />
                      </View>
                    </View>
                    <Skeleton width={96} height={44} radius="control" />
                  </View>
                </Fragment>
              ))}
            </View>
          </View>

          {/* Debts card */}
          <View className="mx-4 gap-3 rounded-card border border-hairline bg-glass p-5">
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <TextLine width="26%" fontSize={18} lineHeight={28} />
              <View
                className="justify-center"
                style={{ minHeight: 22 }}>
                <Skeleton width={56} height={14} />
              </View>
            </View>
            <View className="-mx-5">
              {[0, 1].map((row) => (
                <Fragment key={row}>
                  {row > 0 ? <View className="ms-4 h-px bg-hairline" /> : null}
                  <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
                    <Skeleton width={36} height={36} radius="control" />
                    <View className="min-w-0 flex-1">
                      <TextLine width="45%" fontSize={15} lineHeight={22} />
                    </View>
                    <View
                      className="justify-center"
                      style={{ minHeight: 24 }}>
                      <Skeleton width={84} height={16} />
                    </View>
                    <Skeleton width={16} height={16} radius="chip" />
                  </View>
                </Fragment>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Band 4: Recent transactions card */}
      <View className="mx-4 gap-3 rounded-card border border-hairline bg-glass p-5">
        <View
          className="min-h-7 flex-row items-center"
          style={{ minHeight: 28 }}>
          <TextLine width="48%" fontSize={18} lineHeight={28} />
        </View>
        <View className="-mx-5">
          {[0, 1, 2, 3, 4].map((row) => (
            <Fragment key={row}>
              {row > 0 ? <View className="ms-4 h-px bg-hairline" /> : null}
              <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
                <Skeleton width={40} height={40} radius="control" />
                <View className="min-w-0 flex-1 gap-0.5">
                  <TextLine width="55%" fontSize={14} lineHeight={22} />
                  <TextLine width="35%" fontSize={12} lineHeight={18} />
                </View>
                <View
                  className="justify-center"
                  style={{ minHeight: 24 }}>
                  <Skeleton width={76} height={16} />
                </View>
              </View>
            </Fragment>
          ))}
        </View>
        <View className="flex-row flex-wrap items-center gap-4 border-t border-hairline pt-1">
          {[0, 1].map((link) => (
            <View
              key={link}
              className="min-h-11 min-w-11 justify-center px-2">
              <Skeleton width={64} height={14} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
