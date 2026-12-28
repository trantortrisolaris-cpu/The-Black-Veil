import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.theblackveil.app',
  appName: 'The Black Veil',
  webDir: 'dist',
  backgroundColor: '#141311',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    // Se ocultan también en MainActivity, que las vuelve a esconder tras un diálogo o el teclado.
    SystemBars: { hidden: true, style: 'DARK', initialViewportFitValueHint: 'cover' },
  },
};

export default config;
