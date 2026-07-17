import { type Ref, memo, useCallback, useImperativeHandle } from 'react';
import { Text, View, type ViewProps } from 'react-native';
import { Dimensions } from 'react-native';

import { Image } from 'expo-image';

import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type CatImage } from '@/lib/cats/types';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width / 2;

export type CatImageCardRef = {
  swipe(action: 'left' | 'right'): void;
};

type Props = ViewProps & {
  ref?: Ref<CatImageCardRef>;
  isTop: boolean;
  image: CatImage;
  onSwipe(id: string, action: 'left' | 'right'): void;
};

export const CatImageCard = memo(function CatImageCard({
  ref,
  isTop,
  image,
  onSwipe,
  ...props
}: Props) {
  const translateX = useSharedValue(0);

  useImperativeHandle(ref, () => ({
    swipe(action) {
      translateX.value = withTiming(
        (action === 'right' ? width : -width) * 1.5,
        { duration: 300 },
        (isFinished) => {
          if (isFinished) {
            scheduleOnRN(onSwipe, image.id, action);
          }
        },
      );
    },
  }));

  const gesture = Gesture.Pan()
    .withTestId(isTop ? 'pan-gesture' : '')
    .enabled(isTop)
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd(() => {
      const shouldSwipe = Math.abs(translateX.value) > SWIPE_THRESHOLD;
      if (!shouldSwipe) {
        translateX.value = withSpring(0, { duration: 1000 });
        return;
      }
      translateX.value = withTiming(
        (translateX.value > 0 ? width : -width) * 1.5,
        { duration: 200 },
        (isFinished) => {
          if (isFinished) {
            scheduleOnRN(onSwipe, image.id, translateX.value > 0 ? 'right' : 'left');
          }
        },
      );
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotate = (translateX.value / width) * 20; // max 20deg tilt
    return {
      transform: [{ translateX: translateX.value }, { rotate: `${rotate}deg` }],
    };
  });

  const getStampOpacity = useCallback((value: number, side: 'left' | 'right') => {
    'worklet';
    const leeway = 0.2; // this is to avoid showing the opposite stamp when springing back
    return ((side === 'left' ? -1 : 1) * value) / (width / 3) - leeway;
  }, []);

  const animatedNopeStyle = useAnimatedStyle(() => ({
    opacity: getStampOpacity(translateX.value, 'left'),
  }));

  const animatedLikeStyle = useAnimatedStyle(() => ({
    opacity: getStampOpacity(translateX.value, 'right'),
  }));

  const breed = image.breeds.at(0);

  const cardState = useDerivedValue((): string | undefined =>
    translateX.value === 0 ? 'swipeable' : 'swiped',
  );

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        {...props}
        style={animatedCardStyle}
        testID="cat-image-card"
        aria-valuetext={cardState}
      >
        <Image className="size-full overflow-hidden rounded-2xl bg-gray-200" source={image.url} />

        <Animated.View
          className="absolute left-8 top-16 -rotate-12 rounded-lg border-4 border-green-500 px-4"
          style={animatedLikeStyle}
        >
          <Text className="text-center font-bold text-4xl leading-snug text-green-500">LIKE</Text>
        </Animated.View>

        <Animated.View
          className="absolute right-8 top-16 rotate-12 rounded-lg border-4 border-red-500 px-3"
          style={animatedNopeStyle}
        >
          <Text className="text-center font-bold text-4xl leading-snug text-red-500">NOPE</Text>
        </Animated.View>

        {breed && (
          <View className="absolute inset-x-4 bottom-0 flex-row justify-between rounded-t-2xl bg-white px-4 py-2">
            <View>
              <Text className="font-bold text-base">{breed.name}</Text>
              <Text className="font-bold text-xs text-gray-dark">{breed.origin}</Text>
            </View>
            <View>
              <Text className="font-bold text-base">{breed.affection_level}</Text>
            </View>
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
});
