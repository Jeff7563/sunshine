import React from 'react';

// Simple Field wrapper used in filterview (stub)
export const Field = ({ label, children }: { label?: string; children: React.ReactNode }) => (
  <div className="flex flex-col">
    {label && <label className="text-sm font-semibold text-gray-700 ml-1 mb-1">{label}</label>}
    {children}
  </div>
);

export default Field;
