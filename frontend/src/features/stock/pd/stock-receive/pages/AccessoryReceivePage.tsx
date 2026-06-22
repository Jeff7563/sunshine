import React from 'react';
import { PageTitle } from '@/components';
import { TbBox } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

const AccessoryReceivePage = () => {
  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="flex-1 p-6 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white rounded-xl shadow-sm border border-zinc-200">
          <div className="flex items-center gap-2 text-zinc-800">
            <TbBox className="text-primary-500 w-6 h-6" />
            <PageTitle>ของตกแต่งที่มากับรถ</PageTitle>
          </div>
        </div>
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 p-6 flex flex-col items-center justify-center">
            <BodyText className="text-zinc-500">
                ฟังก์ชันการบันทึกของตกแต่งที่มากับรถกำลังอยู่ระหว่างการพัฒนา...
            </BodyText>
        </div>
      </div>
    </div>
  );
};

export default AccessoryReceivePage;
