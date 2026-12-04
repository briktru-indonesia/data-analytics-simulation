import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './gaya.css';
import { Tablet } from './Tablet.tsx';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <Tablet />
  </StrictMode>,
);
