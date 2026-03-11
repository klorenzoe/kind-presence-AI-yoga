/* eslint-disable @typescript-eslint/no-explicit-any */
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation, Autoplay } from 'swiper/modules';
import { Box, Grid, Typography } from '@mui/material';
import { useEffect, useRef } from 'react';

interface ImageCarouselProps {
  images: string[];
  showIndex: boolean;
  width?: string | number;
  height?: string | number;
  autoplay?: boolean;
  delayMs?: number;
  isPlaying?: boolean;
}

export default function ImageCarousel(props: ImageCarouselProps) {
  const { images, showIndex, width, height, autoplay, delayMs, isPlaying = true } = props;
  const swiperRef = useRef<any>(null);

  const modules = [Navigation];
  if (autoplay) {
    modules.push(Autoplay);
  }

  useEffect(() => {
    if (!autoplay) return;
    if (!swiperRef.current) return;
    if (isPlaying) {
      swiperRef.current.autoplay.stop();
    } else {
      swiperRef.current.autoplay.start();
    }
  }, [isPlaying, autoplay]);

  return (
    <Box sx={{ width, height }}>
      <Swiper
        navigation
        modules={modules}
        loop
        style={{ width, height }}
        autoplay={
          autoplay
            ? {
                delay: delayMs || 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : undefined
        }
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
      >
        {images.map((src, index) => (
          <SwiperSlide key={index}>
            <Grid container sx={{ backgroundColor: '#2D5A3D', color: 'white', height: '100%' }}>
              <Grid
                size={12}
                sx={{
                  backgroundColor: '#E8F5E9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: showIndex ? 'calc(100% - 32px)' : '100%',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  alt="routine"
                  src={src}
                  sx={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                  }}
                />
              </Grid>
              {showIndex ? (
                <Grid size={12} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 0.5, height: 32 }}>
                  <Typography variant="overline" sx={{ fontWeight: 600, letterSpacing: 1 }}>
                    {' '}
                    Pose {index + 1}
                  </Typography>
                </Grid>
              ) : (
                <></>
              )}
            </Grid>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
}
