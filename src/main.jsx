import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 30001,
        style: { fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '14px' },
        success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
      }}
    />
  </React.StrictMode>
);
