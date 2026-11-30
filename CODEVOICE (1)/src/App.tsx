import { useEffect } from 'react';
import { useAppStore } from './store/appStore';
import LandingPage from './screens/LandingPage';
import Dashboard from './screens/Dashboard';
import Workspace from './screens/Workspace';
import Settings from './screens/Settings';

function App() {
  const currentView = useAppStore((s) => s.currentView);
  const loadFromStorage = useAppStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  switch (currentView) {
    case 'landing':
      return <LandingPage />;
    case 'dashboard':
      return <Dashboard />;
    case 'workspace':
      return <Workspace />;
    case 'settings':
      return <Settings />;
    default:
      return <LandingPage />;
  }
}

export default App;
