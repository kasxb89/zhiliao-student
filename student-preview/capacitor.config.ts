import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'org.example.zhiliao',
  appName: '知了',
  webDir: '../dist-student',
  backgroundColor: '#f7f8fc',
  ios: { contentInset: 'automatic', backgroundColor: '#f7f8fc' },
  android: { backgroundColor: '#f7f8fc', allowMixedContent: false },
};
export default config;
