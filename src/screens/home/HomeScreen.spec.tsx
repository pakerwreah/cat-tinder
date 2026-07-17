import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render } from '@testing-library/react-native';
import { type PanGesture } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { CatsClientProvider } from '@/lib/cats';
import { CatsClient } from '@/lib/cats/client';
import { type CatImage } from '@/lib/cats/types';
import { type Result } from '@/lib/http/client';
import { queryClient } from '@/lib/query/client';
import { HomeScreen } from '@/screens/home/HomeScreen';

describe('HomeScreen', () => {
  let catsClient: jest.Mocked<CatsClient>;

  beforeEach(() => {
    catsClient = jest.mocked(
      new CatsClient(
        {
          fetch: jest.fn().mockResolvedValue([null, {}]),
        },
        () => 'user-id',
      ),
    );
    jest.spyOn(catsClient, 'getImages');
    jest.spyOn(catsClient, 'addFavourite');

    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  async function renderHomeScreen() {
    return render(
      <QueryClientProvider client={queryClient}>
        <CatsClientProvider client={catsClient}>
          <HomeScreen />
        </CatsClientProvider>
      </QueryClientProvider>,
    );
  }

  it('Swipe Left (dislike)', async () => {
    catsClient.getImages.mockResolvedValueOnce(makeCatsResult(5));

    const { findAllByTestId, getAllByTestId } = await renderHomeScreen();

    expect(await findAllByTestId('cat-image-card')).toHaveLength(5);

    const panGesture = getByGestureTestId('pan-gesture');

    await act(() => {
      fireGestureHandler<PanGesture>(panGesture, [{ translationX: 0 }, { translationX: -1000 }]);
      jest.advanceTimersByTime(500);
    });

    expect(getAllByTestId('cat-image-card')).toHaveLength(4);

    expect(catsClient.addFavourite).not.toHaveBeenCalled();
  });

  it('Swipe Right (like)', async () => {
    catsClient.getImages.mockResolvedValueOnce(makeCatsResult(5));

    const { findAllByTestId, getAllByTestId } = await renderHomeScreen();

    expect(await findAllByTestId('cat-image-card')).toHaveLength(5);

    const panGesture = getByGestureTestId('pan-gesture');

    await act(() => {
      fireGestureHandler<PanGesture>(panGesture, [{ translationX: 0 }, { translationX: 1000 }]);
      jest.advanceTimersByTime(500);
    });

    expect(getAllByTestId('cat-image-card')).toHaveLength(4);

    expect(catsClient.addFavourite).toHaveBeenCalledWith('1');
  });

  it('Tap dislike button', async () => {
    catsClient.getImages.mockResolvedValueOnce(makeCatsResult(5));

    const { findAllByTestId, getAllByTestId, getByTestId } = await renderHomeScreen();

    const dislikeBtn = getByTestId('dislike-btn');

    expect(dislikeBtn).toBeDisabled();

    expect(await findAllByTestId('cat-image-card')).toHaveLength(5);

    expect(dislikeBtn).toBeEnabled();

    await act(async () => {
      await fireEvent.press(dislikeBtn);
      jest.advanceTimersByTime(500);
    });

    expect(getAllByTestId('cat-image-card')).toHaveLength(4);

    expect(catsClient.addFavourite).not.toHaveBeenCalled();
  });

  it('Tap like button', async () => {
    catsClient.getImages.mockResolvedValueOnce(makeCatsResult(5));

    const { findAllByTestId, getAllByTestId, getByTestId } = await renderHomeScreen();

    const likeBtn = getByTestId('like-btn');

    expect(likeBtn).toBeDisabled();

    expect(await findAllByTestId('cat-image-card')).toHaveLength(5);

    expect(likeBtn).toBeEnabled();

    await act(async () => {
      await fireEvent.press(likeBtn);
      jest.advanceTimersByTime(500);
    });

    expect(getAllByTestId('cat-image-card')).toHaveLength(4);

    expect(catsClient.addFavourite).toHaveBeenCalledWith('1');
  });
});

const makeCatsResult = (length: number): Result<CatImage[]> => [
  null,
  Array.from({ length }, (_, i) => mockCat((++i).toString())),
];

const mockCat = (id: string): CatImage => ({
  id: id,
  url: 'cat url ' + id,
  breeds: [
    {
      name: 'Cat ' + id,
      origin: 'Cat Origin ' + id,
      affection_level: 3,
    },
  ],
});
