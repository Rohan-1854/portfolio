import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { caseStudies } from './data/caseStudies';
import './index.css';

const CasePage = lazy(() => import('./components/CasePage'));
const slug = location.pathname.match(/^\/work\/([a-z0-9-]+)\/?$/)?.[1];
const study = caseStudies.find((c) => c.slug === slug);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {study ? <Suspense fallback={null}><CasePage study={study} /></Suspense> : <App />}
  </React.StrictMode>,
);
