import { View } from 'react-native';

export type SparklineTone = 'income' | 'expense';

export type SparklineProps = {
  /** Daily values, oldest first. */
  values: readonly number[];
  tone: SparklineTone;
  height?: number;
  testID?: string;
};

/**
 * Decorative bar sparkline built from lightweight Views (no chart library, no
 * colour-only meaning: the adjacent card carries the amount and label).
 */
export function Sparkline({ values, tone, height = 32, testID }: SparklineProps) {
  const max = Math.max(...values, 0);
  const barClass = tone === 'income' ? 'bg-income' : 'bg-expense';

  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="flex-row items-end gap-0.5"
      style={{ height }}>
      {values.map((value, index) => {
        const ratio = max > 0 ? Math.max(0, value) / max : 0;
        const barHeight = Math.max(2, Math.round(ratio * height));
        return (
          <View
            key={index}
            className={`flex-1 rounded-full ${barClass}`}
            style={{ height: barHeight, opacity: value > 0 ? 1 : 0.25 }}
          />
        );
      })}
    </View>
  );
}
