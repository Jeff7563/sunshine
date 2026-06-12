/**
 * หน้า "อนุมัติสินค้าคืน" (Premiums Return Approve)
 * เรียกใช้งาน ReturnPageTemplate ในโหมด 'approve'
 */
import React from 'react';
import ReturnPageTemplate from '../components/ReturnPageTemplate';

const PremiumsReturnApprovePage: React.FC = () => {
    return <ReturnPageTemplate mode="approve" />;
};

export default PremiumsReturnApprovePage;
