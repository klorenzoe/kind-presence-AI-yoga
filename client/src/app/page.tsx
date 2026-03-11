'use client';
import { Box, Divider, Tab, Grid, Typography, Paper } from '@mui/material';
import { useState } from 'react';
import { TabContext, TabList, TabPanel } from '@mui/lab';

export default function Home() {
  const [currentTab, setCurrentTab] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const HomeTab = () => {
    return (
      <Grid
        container
        sx={{
          minHeight: '75vh',
          justifyContent: 'center',
          alignItems: 'center',
          px: 4,
        }}
      >
        <Grid size={6} sx={{ display: 'flex', justifyContent: 'center' }}>
          <Box
            component="img"
            src="/assets/logo2.png"
            sx={{
              width: 500,
              height: 'auto',
              filter: 'drop-shadow(0 8px 24px rgba(74, 124, 89, 0.15))',
            }}
          />
        </Grid>
        <Grid size={5}>
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
              boxShadow: '0 12px 40px rgba(74, 124, 89, 0.25)',
            }}
          >
            <Typography
              variant="h5"
              color="white"
              sx={{
                lineHeight: 1.8,
                fontWeight: 300,
              }}
            >
              Kind Presence is a space created to bring you closer to the here and now. Within this space, you can build and explore yoga
              flows crafted by people who may share more with you than you imagine. Allow yourself to create and feel. Use this app freely
              and without pressure. The developer would be genuinely happy to have you as part of this conscious and kind community.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  const AboutProjectTab = () => {
    return (
      <Grid
        container
        sx={{
          minHeight: '75vh',
          justifyContent: 'center',
          alignItems: 'center',
          px: 4,
        }}
      >
        <Grid size={6} sx={{ display: 'flex', justifyContent: 'center' }}>
          <Typography variant="h2" gutterBottom color="primary.main">
            How was this project born
          </Typography>
        </Grid>
        <Grid size={5}>
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
              boxShadow: '0 12px 40px rgba(74, 124, 89, 0.25)',
            }}
          >
            <Typography
              variant="h5"
              color="white"
              sx={{
                lineHeight: 1.8,
                fontWeight: 300,
              }}
            >
              This project was born during a time of deep change in my life. A moment when I discovered that yoga and meditation can offer
              more answers than we often expect. I chose to step into a period of learning, reflection, and personal growth, seeking work
              and experiences that align more closely with a sense of peace and purpose. I don't know exactly where this path will lead, or
              how quickly clarity will come. What this time has taught me, though, is patience... and how to find love within that patience.
              Yoga has been a space of calm and connection for me, and I wanted to create a place where that feeling could live and be
              shared with anyone who might need it. This project wasn't created with money in mind. It was born from a sincere desire to
              offer something to the community, a small offering of presence, peace, and kindness.
            </Typography>
            <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.3)' }} />
            <Typography variant="body1" color="white" sx={{ display: 'flex', justifyContent: 'flex-end', opacity: 0.9 }}>
              Katherine Lorenzo, August 2025
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  const AboutMeTab = () => {
    return (
      <Grid
        container
        sx={{
          minHeight: '75vh',
          justifyContent: 'center',
          alignItems: 'center',
          px: 4,
        }}
      >
        <Grid size={6} sx={{ display: 'flex', justifyContent: 'center' }}>
          <Typography variant="h2" gutterBottom color="primary.main">
            About Me
          </Typography>
        </Grid>
        <Grid size={5}>
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
              boxShadow: '0 12px 40px rgba(74, 124, 89, 0.25)',
            }}
          >
            <Typography
              variant="h5"
              color="white"
              sx={{
                lineHeight: 1.8,
                fontWeight: 300,
              }}
            >
              My name is Katherine Lorenzo. I was born in 1997 in Guatemala. I'm a woman who, when the time feels right, will adopt a cat,
              and I will name Tofu. I'm vegetarian and slowly transitioning into a vegan lifestyle. I'm a feminist, and I have a deep love
              for plants and conscious living. Professionally, I'm a systems engineer with several years of experience developing software.
              My work moves fluidly between full-stack development, cloud architecture, and DevOps. This project was born from that
              intersection, part portfolio, part passion, and I hope it becomes something meaningful or helpful for someone out there.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  const Reflexion = () => {
    return (
      <Grid
        container
        sx={{
          minHeight: '75vh',
          justifyContent: 'center',
          alignItems: 'center',
          px: 4,
          py: 8,
        }}
      >
        <Grid size={6} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Typography variant="h2" gutterBottom color="primary.main">
            Reflection
          </Typography>
        </Grid>
        <Grid size={5} sx={{ display: 'flex', alignItems: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
              boxShadow: '0 12px 40px rgba(74, 124, 89, 0.25)',
            }}
          >
            <Typography
              variant="h5"
              color="white"
              sx={{
                lineHeight: 1.8,
                fontWeight: 300,
              }}
            >
              And finally, if you're open to listen, I'd love to share something I've been learning recently. Sometimes we want to have the
              right answers for everything in life, without realizing that life isn't about having the right answer. It's about walking
              different paths. No path is better than another. Every path has something to teach you. What truly matters is that you listen
              to yourself, to your body. Your body knows things. Some paths will feel more comfortable than others because you are a person
              full of dreams, values, ideas, creativity, and, above all, you are a unique individual. That's why listening to yourself is
              essential to finding the path that brings you peace. The system we live in doesn't teach us to look within. It teaches us to
              trust everything but ourselves. (Have you ever seen the movie Peaceful Warrior? I recommend it.) You will never be better than
              anyone else. But you will also never be less. Embrace your authenticity, and seek spaces that support the person you want to
              become.
            </Typography>
            <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.3)' }} />
            <Typography variant="body1" color="white" sx={{ display: 'flex', justifyContent: 'flex-end', opacity: 0.9 }}>
              Katherine Lorenzo, August 2025
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  const tabs = [
    {
      id: 0,
      name: 'Home',
      component: <HomeTab />,
    },
    {
      id: 1,
      name: 'About Project',
      component: <AboutProjectTab />,
    },
    {
      id: 2,
      name: 'About Me',
      component: <AboutMeTab />,
    },
    {
      id: 3,
      name: 'Reflection',
      component: <Reflexion />,
    },
  ];

  return (
    <TabContext value={currentTab}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #4A7C59 0%, #2D5A3D 100%)',
          padding: 2,
          boxShadow: '0 4px 20px rgba(74, 124, 89, 0.15)',
        }}
      >
        <TabList
          onChange={handleChange}
          TabIndicatorProps={{
            style: { backgroundColor: '#C9A882', height: 3 },
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              label={tab.name}
              value={tab.id}
              sx={{
                color: 'rgba(255,255,255,0.8)',
                fontWeight: 400,
                fontSize: '0.85rem',
                letterSpacing: '0.02em',
                px: 2.5,
                py: 1,
                borderRadius: 2,
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  color: 'white',
                  fontWeight: 500,
                },
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                },
              }}
            />
          ))}
        </TabList>
      </Box>

      {tabs.map((tab) => (
        <TabPanel key={tab.id} value={tab.id} sx={{ p: 0, pt: 4 }}>
          {tab.component}
        </TabPanel>
      ))}
    </TabContext>
  );
}
