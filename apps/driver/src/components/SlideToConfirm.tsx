import { colors } from '@/theme/colors';
import { useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Props = {
  label: string;
  disabled?: boolean;
  onConfirm: () => void;
};

const THUMB = 56;

/**
 * Slide-to-confirm control for pickup / delivery handoffs.
 */
export function SlideToConfirm({ label, disabled = false, onConfirm }: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const confirmedRef = useRef(false);

  const maxX = Math.max(trackWidth - THUMB - 8, 0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderMove: (_, gesture) => {
        if (confirmedRef.current || disabled) return;
        const next = Math.min(Math.max(gesture.dx, 0), maxX);
        translateX.setValue(next);
      },
      onPanResponderRelease: (_, gesture) => {
        if (confirmedRef.current || disabled) return;
        if (gesture.dx >= maxX * 0.85) {
          confirmedRef.current = true;
          Animated.timing(translateX, {
            toValue: maxX,
            duration: 120,
            useNativeDriver: false,
          }).start(() => onConfirm());
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  const onLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      style={[styles.track, disabled && styles.trackDisabled]}
      onLayout={onLayout}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View
        style={[styles.thumb, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}>
        <Text style={styles.thumbIcon}>››</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 4,
  },
  trackDisabled: {
    opacity: 0.55,
  },
  label: {
    position: 'absolute',
    alignSelf: 'center',
    color: colors.white,
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbIcon: {
    color: colors.brand,
    fontSize: 22,
    fontWeight: '900',
    marginTop: -2,
  },
});
