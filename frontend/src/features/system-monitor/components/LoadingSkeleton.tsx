import React from 'react';

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse space-y-8">
      {/* Stats Summary Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white rounded-3xl border border-gray-100 p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 bg-gray-100 rounded-2xl"></div>
              <div className="w-12 h-6 bg-gray-50 rounded-lg"></div>
            </div>
            <div className="space-y-2">
              <div className="w-20 h-4 bg-gray-100 rounded-lg"></div>
              <div className="w-12 h-6 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-white rounded-3xl border border-gray-100 p-8 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-2xl"></div>
              <div className="space-y-2">
                <div className="w-32 h-5 bg-gray-100 rounded-lg"></div>
                <div className="w-24 h-3 bg-gray-50 rounded-lg"></div>
              </div>
            </div>
            <div className="w-full h-4 bg-gray-50 rounded-lg"></div>
            <div className="w-2/3 h-4 bg-gray-50 rounded-lg"></div>
          </div>
        ))}
      </div>

      {/* Advanced Global Monitor Skeleton */}
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden">
        <div className="p-6 bg-gray-900 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-800 rounded-2xl"></div>
            <div className="space-y-2">
              <div className="w-48 h-5 bg-gray-800 rounded-lg"></div>
              <div className="w-32 h-3 bg-gray-700 rounded-lg"></div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-32 h-10 bg-gray-800 rounded-xl"></div>
            <div className="w-32 h-10 bg-gray-800 rounded-xl"></div>
          </div>
        </div>
        <div className="p-0 flex h-[600px]">
          <div className="w-1/3 border-r border-gray-50 p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-2xl space-y-2">
                <div className="flex justify-between">
                  <div className="w-16 h-4 bg-gray-200 rounded"></div>
                  <div className="w-12 h-4 bg-gray-200 rounded"></div>
                </div>
                <div className="w-full h-4 bg-gray-100 rounded"></div>
              </div>
            ))}
          </div>
          <div className="flex-1 p-8 bg-gray-50/30 flex items-center justify-center">
             <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto"></div>
                <div className="w-48 h-4 bg-gray-100 rounded-lg mx-auto"></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;
