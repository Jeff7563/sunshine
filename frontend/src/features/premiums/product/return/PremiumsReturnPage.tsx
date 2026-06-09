/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange)
 * เรียกใช้งาน ReturnPageTemplate ในโหมด 'entry'
 */
import React from 'react';
import ReturnPageTemplate from './components/ReturnPageTemplate';

const PremiumsReturnPage: React.FC = () => {
    return <ReturnPageTemplate mode="entry" />;
};

export default PremiumsReturnPage;
