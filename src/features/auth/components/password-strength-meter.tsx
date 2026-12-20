import { styled } from 'nativewind';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { tv } from 'tailwind-variants';

import { Text } from '@/components/ui/text';
import type { PasswordStrength, PasswordStrengthRule } from '@/lib/auth/password-strength';
import { useT, type TranslationKey } from '@/lib/i18n';

const AnimatedView = styled(Animated.View);

const SEGMENT_SLOTS = [
  { id: 'first', position: 0 },
  { id: 'second', position: 1 },
  { id: 'third', position: 2 },
  { id: 'fourth', position: 3 },
] as const;

const SYMBOL_MET = '✓';
const SYMBOL_NOT_MET = '○';

const SEGMENT_DURATION_MS = 180;
const VERDICT_DURATION_MS = 150;
const RULE_POP_STEP_MS = 100;
const RULE_POP_SCALE = 1.35;
const INACTIVE_SEGMENT_OPACITY = 0.4;
const INACTIVE_SEGMENT_SCALE = 0.92;

type StrengthTone = 'destructive' | 'warning' | 'success';
type SegmentTone = StrengthTone | 'inactive';
type RuleState = 'met' | 'unmet';

const strengthSegment = tv({
  base: 'h-1.5 flex-1 rounded-full',
  variants: {
    tone: {
      destructive: 'bg-destructive',
      warning: 'bg-warning',
      success: 'bg-success',
      inactive: 'bg-muted',
    },
  },
});

const strengthVerdict = tv({
  base: 'font-bold',
  variants: {
    tone: {
      destructive: 'text-destructive',
      warning: 'text-warning',
      success: 'text-success',
    },
  },
});

const strengthRuleLabel = tv({
  variants: {
    state: {
      met: 'text-foreground',
      unmet: 'text-muted-foreground',
    },
  },
});

const strengthRuleSymbol = tv({
  base: 'font-bold',
  variants: {
    state: {
      met: 'text-success',
      unmet: 'text-muted-foreground',
    },
  },
});

function resolveStrengthTone(score: PasswordStrength['score']): StrengthTone {
  if (score <= 1) return 'destructive';
  if (score === 2) return 'warning';
  return 'success';
}

function resolveRuleState(isMet: boolean): RuleState {
  return isMet ? 'met' : 'unmet';
}

type StrengthSegmentProps = {
  testID: string;
  isFilled: boolean;
  tone: SegmentTone;
};

function StrengthSegment({ testID, isFilled, tone }: StrengthSegmentProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(isFilled ? 1 : INACTIVE_SEGMENT_OPACITY);
  const scale = useSharedValue(isFilled ? 1 : INACTIVE_SEGMENT_SCALE);

  useEffect(() => {
    const nextOpacity = isFilled ? 1 : INACTIVE_SEGMENT_OPACITY;
    const nextScale = isFilled ? 1 : INACTIVE_SEGMENT_SCALE;

    if (reduceMotion) {
      cancelAnimation(opacity);
      cancelAnimation(scale);
      opacity.value = nextOpacity;
      scale.value = nextScale;
      return;
    }

    opacity.value = withTiming(nextOpacity, { duration: SEGMENT_DURATION_MS });
    scale.value = withTiming(nextScale, { duration: SEGMENT_DURATION_MS });

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(scale);
    };
  }, [isFilled, reduceMotion, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedView
      testID={testID}
      className={strengthSegment({ tone })}
      style={animatedStyle}
    />
  );
}

type StrengthVerdictProps = {
  verdictKey: TranslationKey;
  tone: StrengthTone;
};

function StrengthVerdict({ verdictKey, tone }: StrengthVerdictProps) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  const previousVerdictKey = useRef(verdictKey);

  useEffect(() => {
    const didVerdictChange = previousVerdictKey.current !== verdictKey;
    previousVerdictKey.current = verdictKey;

    if (!didVerdictChange || reduceMotion) {
      cancelAnimation(opacity);
      opacity.value = 1;
      return;
    }

    opacity.value = 0;
    opacity.value = withTiming(1, { duration: VERDICT_DURATION_MS });

    return () => {
      cancelAnimation(opacity);
    };
  }, [verdictKey, reduceMotion, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <AnimatedView style={animatedStyle}>
      <Text size="xs" className={strengthVerdict({ tone })}>
        {t(verdictKey)}
      </Text>
    </AnimatedView>
  );
}

type StrengthRuleSymbolProps = {
  isMet: boolean;
};

function StrengthRuleSymbol({ isMet }: StrengthRuleSymbolProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const wasMet = useRef(isMet);

  useEffect(() => {
    const becameMet = isMet && !wasMet.current;
    wasMet.current = isMet;

    if (!becameMet || reduceMotion) {
      cancelAnimation(scale);
      scale.value = 1;
      return;
    }

    scale.value = withSequence(
      withTiming(RULE_POP_SCALE, { duration: RULE_POP_STEP_MS }),
      withTiming(1, { duration: RULE_POP_STEP_MS })
    );

    return () => {
      cancelAnimation(scale);
    };
  }, [isMet, reduceMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedView style={animatedStyle}>
      <Text size="xs" className={strengthRuleSymbol({ state: resolveRuleState(isMet) })}>
        {isMet ? SYMBOL_MET : SYMBOL_NOT_MET}
      </Text>
    </AnimatedView>
  );
}

type StrengthRuleRowProps = {
  rule: PasswordStrengthRule;
};

function StrengthRuleRow({ rule }: StrengthRuleRowProps) {
  const t = useT();
  const ruleLabel = t(rule.labelKey);
  const stateText = rule.isMet ? t('auth.strength.met') : t('auth.strength.notMet');

  return (
    <View
      accessible
      accessibilityLabel={`${ruleLabel}: ${stateText}`}
      className="flex-row items-center gap-2">
      <StrengthRuleSymbol isMet={rule.isMet} />
      <Text size="xs" className={strengthRuleLabel({ state: resolveRuleState(rule.isMet) })}>
        {ruleLabel}
      </Text>
    </View>
  );
}

type PasswordStrengthMeterProps = {
  strength: PasswordStrength;
};

export function PasswordStrengthMeter({ strength }: PasswordStrengthMeterProps) {
  const t = useT();
  const tone = resolveStrengthTone(strength.score);
  const verdictText = t(strength.verdictKey);

  return (
    <View testID="password-strength-meter" className="gap-2">
      <View className="gap-1">
        <View className="flex-row items-center justify-between gap-2">
          <Text size="xs" className="text-muted-foreground">
            {t('auth.strength.label')}
          </Text>
          <StrengthVerdict verdictKey={strength.verdictKey} tone={tone} />
        </View>
        <View
          className="flex-row gap-1"
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t('auth.strength.label')}
          accessibilityValue={{
            min: 0,
            max: SEGMENT_SLOTS.length,
            now: strength.score,
            text: verdictText,
          }}>
          {SEGMENT_SLOTS.map((slot) => {
            const isFilled = slot.position < strength.score;

            return (
              <StrengthSegment
                key={slot.id}
                testID={`password-strength-segment-${slot.position}`}
                isFilled={isFilled}
                tone={isFilled ? tone : 'inactive'}
              />
            );
          })}
        </View>
      </View>

      <View className="gap-1">
        {strength.rules.map((rule) => (
          <StrengthRuleRow key={rule.id} rule={rule} />
        ))}
      </View>
    </View>
  );
}
