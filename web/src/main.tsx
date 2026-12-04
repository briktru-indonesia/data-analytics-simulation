import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './gaya.css';
import './desktop.css';
import { Halaman } from './Halaman.tsx';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <Halaman />
  </StrictMode>,
);
