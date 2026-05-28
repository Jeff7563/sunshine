import  { useState } from 'react';

const IsActive = () => {

  const [enabled, setEnabled] = useState(true);

  const toggleStatus = () => {
    setEnabled(!enabled);
  };

  return (
    <div className="flex items-center gap-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">สถานะการใช้งาน</label>
     
      <div 
        onClick={toggleStatus}
        className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          enabled ? 'bg-green-500' : 'bg-gray-300'
        }`}
      >

        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </div>


      <span className={`text-sm ${enabled ? 'text-green-600' : 'text-red-500'}`}>
        {enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
      </span>
    </div>
  );
};

export default IsActive;