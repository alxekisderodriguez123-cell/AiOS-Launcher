export interface AppInfo {
  name: string;
  packageName: string;
  iconKey: AppIconKey;
  gradient: [string, string];
  iconColor?: string;
  category: string;
  version: string;
  description: string;
}

export type AppIconKey =
  | 'phone'
  | 'messages'
  | 'chrome'
  | 'camera'
  | 'photos'
  | 'calendar'
  | 'clock'
  | 'notes'
  | 'weather'
  | 'maps'
  | 'music'
  | 'settings'
  | 'mail'
  | 'files'
  | 'calculator'
  | 'contacts'
  | 'store'
  | 'recorder'
  | 'reminders'
  | 'compass'
  | 'translate'
  | 'health'
  | 'wallet'
  | 'podcasts'
  | 'books'
  | 'shortcuts';
