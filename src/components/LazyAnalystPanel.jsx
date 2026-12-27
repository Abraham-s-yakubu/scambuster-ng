import React, { Suspense, lazy } from 'react';

// The technical-details panel is only shown in Developer mode, so it is loaded
// on demand and kept out of the first download.
const AnalystPanel = lazy(() => import('./AnalystPanel'));

export default function LazyAnalystPanel(props) {
  return (
    <Suspense fallback={null}>
      <AnalystPanel {...props} />
    </Suspense>
  );
}
