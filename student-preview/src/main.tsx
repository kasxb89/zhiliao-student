import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from '../../components/student-learning/App';
import PhonePreview from './PhonePreview';
import '../../components/student-learning/styles.css';
function Entry() {
  const [wide, setWide] = useState(() => window.innerWidth >= 600);
  useEffect(() => { const resize = () => setWide(window.innerWidth >= 600); window.addEventListener('resize',resize); return () => window.removeEventListener('resize',resize); },[]);
  const appMode = new URLSearchParams(window.location.search).get('view') === 'app' || Capacitor.isNativePlatform();
  return wide && !appMode ? <PhonePreview/> : <App/>;
}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Entry /></React.StrictMode>);
