import type { PropsWithChildren } from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';

/** Picks light or dark before anything is drawn, the way hooks/use-palette.tsx does later. */
const EARLY_THEME = `try{var a=localStorage.getItem('appearance');document.documentElement.dataset.theme=a==='light'||a==='dark'?a:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}catch(e){}`;

/** The page around the web app: its name, and its colour before anything has loaded. */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content="#F5F5F5" media="(prefers-color-scheme: light)" />
        <title>Patago</title>
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: 'html,body{background:#0A0A0A}html[data-theme=light],html[data-theme=light] body{background:#E4E4E4}' }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_THEME }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
