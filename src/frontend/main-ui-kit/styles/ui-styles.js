import { xcss } from '@forge/react';

export const pageShellStyles = xcss({
  backgroundColor: 'color.background.neutral.subtle',
  padding: 'space.300',
});

export const surfaceStyles = xcss({
  backgroundColor: 'elevation.surface',
  borderColor: 'color.border',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  padding: 'space.300',
});

export const cardStyles = xcss({
  backgroundColor: 'color.background.neutral.subtle',
  borderColor: 'color.border',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  padding: 'space.200',
  flexGrow: 1,
});

export const navigationStyles = xcss({
  backgroundColor: 'elevation.surface',
  borderColor: 'color.border',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderRadius: 'border.radius',
  padding: 'space.100',
});

export const fieldColumnStyles = xcss({
  minWidth: '220px',
  flexGrow: 1,
});
