import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.theblackveil.app',
  appName: 'The Black Veil',
  webDir: 'dist',
  backgroundColor: '#141311',
  android: {
    allowMixedContent: false,
  },
};

export default config;
