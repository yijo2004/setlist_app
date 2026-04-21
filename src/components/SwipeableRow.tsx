import { useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { useAppTheme } from '../theme/ThemeContext';
import type { ThemeTokens } from '../theme/tokens';

type Props = {
  children: React.ReactNode;
  onDelete: () => void;
  deleteLabel?: string;
  accessibilityLabel?: string;
  /** Extra radius applied to the action container so it matches the child card. */
  borderRadius?: number;
};

/**
 * Wraps a row with a left-swipe gesture that reveals a Delete action.
 * Tap the Delete pill to invoke `onDelete`. The row snaps back after the tap.
 */
export function SwipeableRow({
  children,
  onDelete,
  deleteLabel = 'Delete',
  accessibilityLabel,
  borderRadius = 12,
}: Props) {
  const { theme } = useAppTheme();
  const styles = stylesFor(theme, borderRadius);
  const swipeRef = useRef<Swipeable>(null);

  const handlePress = () => {
    swipeRef.current?.close();
    onDelete();
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-120, -60, 0],
      outputRange: [1, 0.9, 0.7],
      extrapolate: 'clamp',
    });
    return (
      <View style={styles.actionWrap}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? deleteLabel}
          onPress={handlePress}
          style={styles.actionButton}
          activeOpacity={0.85}
        >
          <Animated.View style={{ transform: [{ scale }] }}>
            <Text style={styles.actionIcon}>✕</Text>
            <Text style={styles.actionLabel}>{deleteLabel}</Text>
          </Animated.View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      rightThreshold={40}
      friction={2}
      overshootRight={false}
      containerStyle={styles.container}
    >
      {children}
    </Swipeable>
  );
}

function stylesFor(theme: ThemeTokens, radius: number) {
  return StyleSheet.create({
    container: {
      borderRadius: radius,
      overflow: 'hidden',
    },
    actionWrap: {
      width: 96,
      paddingLeft: 10,
      justifyContent: 'center',
    },
    actionButton: {
      flex: 1,
      borderRadius: radius,
      backgroundColor: theme.danger,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    actionIcon: {
      color: theme.onDanger,
      fontSize: 18,
      fontWeight: '900',
      textAlign: 'center',
    },
    actionLabel: {
      color: theme.onDanger,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.4,
      textAlign: 'center',
      marginTop: 2,
    },
  });
}
