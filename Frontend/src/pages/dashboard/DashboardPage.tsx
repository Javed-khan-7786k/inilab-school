import React from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { withPageLoader } from '../../hoc';

const DashboardPageBase: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">{"Dashboard"}</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
};

export const DashboardPage = withPageLoader(DashboardPageBase, {
  skeleton: 'dashboard',
  displayName: 'DashboardPage',
});
