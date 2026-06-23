import React from 'react';
import BaseStickyFormHeader from '@/components/layout/StickyFormHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';

const StickyFormHeader: React.FC<any> = (props) => {
  const { account } = useAuth();
  const currentUser = account ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() : (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'premiums';

  // If consumer already provides activeUsers, respect it. Otherwise derive from hook.
  const presence = usePresence(currentUser, pageKey);

  const mergedProps = {
    ...props,
    activeUsers: props.activeUsers ?? presence.users,
  };

  return <BaseStickyFormHeader {...mergedProps} />;
};

export default StickyFormHeader;
