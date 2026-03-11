/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { Box, Grid, Typography } from '@mui/material';

type ImageItem = { url: string; audio?: string; index: number; delayMs?: number };
type RoutineCarouselProps = {
  images: ImageItem[];
  width?: number | string;
  height?: number | string;
  isPlaying: boolean;
};

export default function RoutineCarousel(props: RoutineCarouselProps) {
  const { images, width = '100%', height = 'auto', isPlaying } = props;

  const [imageCurrentIdx, setImageCurrentIdx] = useState(0);

  const delays = useMemo(() => images.map((i) => i.delayMs ?? 3000), [images]);

  const swiperRef = useRef<any>(null);
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const remainingRef = useRef<number>(delays[0] ?? 3000);

  const clearTimer = () => {
    if (timerRef.current != null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const pauseAllExcept = (keepIndex: number | null) => {
    audioRefs.current.forEach((a, idx) => {
      if (!a) return;
      if (keepIndex === idx) return;
      a.pause();
    });
  };

  const playCurrentAudio = (idx: number) => {
    const a = audioRefs.current[idx];
    if (!a) return;
    a.play().catch(() => {});
  };

  const scheduleNext = (ms: number) => {
    clearTimer();
    startRef.current = performance.now();
    timerRef.current = window.setTimeout(() => {
      swiperRef.current?.slideNext();
    }, ms);
  };

  const resetAudio = (idx: number) => {
    const a = audioRefs.current[idx];
    if (a) a.currentTime = 0;
  };

  useEffect(() => {
    if (!swiperRef.current) return;

    if (!isPlaying) {
      const elapsed = performance.now() - startRef.current;
      const base = remainingRef.current ?? delays[imageCurrentIdx] ?? 3000;
      remainingRef.current = Math.max(0, base - elapsed);
      clearTimer();
      audioRefs.current[imageCurrentIdx]?.pause();
    } else {
      pauseAllExcept(imageCurrentIdx);
      const ms = remainingRef.current ?? delays[imageCurrentIdx] ?? 3000;
      scheduleNext(ms);
      playCurrentAudio(imageCurrentIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  useEffect(() => {
    remainingRef.current = delays[imageCurrentIdx] ?? 3000;

    if (isPlaying) {
      pauseAllExcept(imageCurrentIdx);
      playCurrentAudio(imageCurrentIdx);
      scheduleNext(remainingRef.current);
    } else {
      clearTimer();
      pauseAllExcept(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageCurrentIdx, delays]);

  useEffect(
    () => () => {
      clearTimer();
      pauseAllExcept(null);
    },
    []
  );

  return (
    <Box sx={{ position: 'relative', width, height }}>
      <Swiper
        navigation
        modules={[Navigation]}
        loop
        onSwiper={(sw) => {
          swiperRef.current = sw;
        }}
        onSlideChange={(sw) => {
          setImageCurrentIdx((idx) => {
            resetAudio(idx);
            return sw.realIndex;
          });
        }}
        style={{ width: '100%', height: '100%' }}
      >
        {images.map((image, index) => (
          <SwiperSlide key={index}>
            <Grid container sx={{ backgroundColor: '#2D5A3D', color: 'white', height: '100%' }}>
              <Grid
                size={12}
                sx={{
                  backgroundColor: '#f5f8f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 'calc(100% - 40px)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  alt="routine"
                  src={image.url}
                  sx={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                  }}
                />
              </Grid>
              <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1, height: 40 }}>
                <Typography variant="overline" sx={{ fontWeight: 600, letterSpacing: 1 }}>
                  Pose {index + 1}
                </Typography>
              </Grid>
            </Grid>
            {image.audio ? <audio ref={(el: any) => (audioRefs.current[index] = el)} src={image.audio} preload="auto" /> : <></>}
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
}
