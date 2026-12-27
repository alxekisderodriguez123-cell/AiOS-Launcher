import React, { useMemo } from 'react';
import { AppRepository } from './data/AppRepository';
import { HomeScreen } from './screens/HomeScreen';

export const App: React.FC = () => {
  const repository = useMemo(() => new AppRepository(), []);
  const apps = useMemo(() => repository.getInstalledApps(), [repository]);

  return <HomeScreen apps={apps} />;
};

export default App;
