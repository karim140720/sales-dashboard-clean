import React from 'react';
import Overview from './Overview';

const OverviewWithAccessControl = () => {
  // AppKpiBlocker is now handling blocking at app level
  return <Overview />;
};

export default OverviewWithAccessControl;
