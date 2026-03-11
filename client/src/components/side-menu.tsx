'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Collapse, Grid, IconButton } from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import MenuIcon from '@mui/icons-material/Menu';

import PinkLotusIcon from './icons/pink-lotus';
import ElephantIcon from './icons/elephant';
import HummingbirdIcon from './icons/hummingbird';
import BirdIcon from './icons/bird';

type MenuNode = {
  text: string;
  icon?: React.ReactNode;
  path?: string;
  children?: MenuNode[];
};

export default function SideMenu() {
  const [open, setOpen] = React.useState(false);
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({});

  const menuOptions: MenuNode[] = [
    {
      text: 'About Poses',
      icon: <PinkLotusIcon />,
      path: '/yoga/poses',
    },
    {
      text: 'Routines',
      icon: <ElephantIcon />,
      path: '/yoga/routines',
    },
    {
      text: 'My Routines',
      icon: <HummingbirdIcon />,
      path: '/yoga/my-routines',
    },
  ];

  const toggleSideMenu = (newOpen: boolean) => () => setOpen(newOpen);

  const toggleSection = (key: string) => setOpenSections((s) => ({ ...s, [key]: !s[key] }));

  const renderNodes = (nodes: MenuNode[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = !!node.children?.length;
      const key = `${'—'.repeat(depth)}${node.text}`;

      if (hasChildren) {
        return (
          <React.Fragment key={key}>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => toggleSection(key)}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  },
                }}
              >
                {node.icon && <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{node.icon}</ListItemIcon>}
                <ListItemText primary={node.text} />
                {openSections[key] ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>
            <Collapse in={!!openSections[key]} timeout="auto" unmountOnExit>
              <List component="div" disablePadding sx={{ pl: 4 }}>
                {renderNodes(node.children!, depth + 1)}
              </List>
            </Collapse>
          </React.Fragment>
        );
      }

      return (
        <ListItem key={key} disablePadding>
          <ListItemButton
            component={Link}
            href={node.path!}
            onClick={toggleSideMenu(false)}
            sx={{
              mx: 1,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
              },
            }}
          >
            {node.icon && <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{node.icon}</ListItemIcon>}
            <ListItemText primary={node.text} />
          </ListItemButton>
        </ListItem>
      );
    });

  const SideMenuList = (
    <Box sx={{ width: 280, color: 'whitesmoke' }} role="presentation">
      <List>
        <ListItem disablePadding>
          <ListItemButton
            component={Link}
            href="/"
            onClick={toggleSideMenu(false)}
            sx={{
              mx: 1,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.15)',
              },
            }}
          >
            <Box component="img" src="/assets/logo1.png" sx={{ width: 200, height: 'auto' }} />
          </ListItemButton>
        </ListItem>

        {renderNodes(menuOptions)}
      </List>
    </Box>
  );

  return (
    <div>
      <Grid container sx={{ position: 'fixed', zIndex: 10 }}>
        <Grid p={2}>
          <IconButton
            onClick={toggleSideMenu(true)}
            size="large"
            sx={{
              p: 1.5,
              backgroundColor: 'primary.main',
              color: 'white',
              boxShadow: '0 4px 12px rgba(74, 124, 89, 0.3)',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'primary.dark',
                transform: 'scale(1.05)',
                boxShadow: '0 6px 16px rgba(74, 124, 89, 0.4)',
              },
            }}
          >
            <MenuIcon />
          </IconButton>
        </Grid>
      </Grid>

      <Drawer open={open} onClose={toggleSideMenu(false)}>
        {SideMenuList}
      </Drawer>
    </div>
  );
}
