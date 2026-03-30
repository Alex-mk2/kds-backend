import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kds.app',
  appName: 'Burger KDS',
  webDir: 'dist',
  server: {
    cleartext: true,
  },

  plugins:{
    CapacitorHttp: {
      enabled: true,
    }
  }
};

export default config;
