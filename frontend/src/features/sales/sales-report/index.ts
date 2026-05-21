import {
  TbArrowsTransferDown,
  TbChartBar,
  TbCurrencyBaht,
  TbUsers,
  TbBookmarkPlus,
  TbBookmarkMinus,
  TbBookmarkOff,
  TbBookmark,
  TbKeyOff,
  TbMoneybag,
  TbHeartHandshake,
  TbUsersGroup,
  TbPasswordUser,
  TbBuildingBank,
  TbFilePencil,
  TbActivity,
  TbGift,
  TbFileCheck,
  TbOutbound,
  TbClockHour4,
} from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop } from '../../../stock/components';

type ReportItem = {
  title: string;
  description: string;
  icon: any;
  path: string;
};

type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  tone: {
    softBg: string;
    softBorder: string;
    softText: string;
    iconBg: string;
    iconText: string;
    cardGlow: string;
  };
  items: ReportItem[];
};

const orangeTone = {
  softBg: 'bg-orange-50',
  softBorder: 'border-orange-200',
  softText: 'text-orange-700',
  iconBg: 'bg-orange-100',
  iconText: 'text-orange-600',
  cardGlow: 'hover:shadow-orange-200/70',
};

const reportCategories: ReportCategory[] = [
  {
    id: 'booking',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸à¸²à¸£à¸ˆà¸­à¸‡',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸£à¸°à¸šà¸šà¸à¸²à¸£à¸ˆà¸­à¸‡',
    subtitle: 'à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸à¸²à¸£à¸£à¸±à¸šà¸ˆà¸­à¸‡à¹à¸¥à¸°à¸ªà¸–à¸²à¸™à¸°à¸£à¸–à¸ˆà¸­à¸‡',
    description: 'à¸£à¸§à¸¡à¸£à¸²à¸¢à¸‡à¸²à¸™à¸—à¸µà¹ˆà¹€à¸à¸µà¹ˆà¸¢à¸§à¸à¸±à¸šà¸à¸²à¸£à¸ˆà¸­à¸‡à¸£à¸– à¸—à¸±à¹‰à¸‡à¸à¸²à¸£à¸£à¸±à¸šà¸ˆà¸­à¸‡ à¸£à¸–à¸ˆà¸­à¸‡à¹„à¸¡à¹ˆà¸£à¸°à¸šà¸¸à¸•à¸±à¸§à¸–à¸±à¸‡ à¸£à¸–à¸ˆà¸­à¸‡à¸—à¸µà¹ˆà¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¹„à¸”à¹‰à¸‚à¸²à¸¢ à¹à¸¥à¸°à¸à¸²à¸£à¸‚à¸²à¸¢à¸£à¸–à¸ˆà¸­à¸‡',
    icon: TbBookmark,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸£à¸±à¸šà¸ˆà¸­à¸‡à¸£à¸–',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸à¸²à¸£à¸ˆà¸­à¸‡à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbBookmarkPlus,
        path: '/sales/sales-report/booking/received',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸ˆà¸­à¸‡à¸£à¸–à¸ˆà¸­à¸‡à¹„à¸¡à¹ˆà¸£à¸°à¸šà¸¸à¸•à¸±à¸§à¸–à¸±à¸‡',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸£à¸–à¸ˆà¸­à¸‡à¹à¸šà¸šà¹„à¸¡à¹ˆà¸£à¸°à¸šà¸¸à¸•à¸±à¸§à¸–à¸±à¸‡à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbBookmarkMinus,
        path: '/sales/sales-report/booking/no-chassis',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸£à¸–à¸ˆà¸­à¸‡à¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¹„à¸”à¹‰à¸‚à¸²à¸¢',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸£à¸–à¸ˆà¸­à¸‡à¸—à¸µà¹ˆà¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¹„à¸”à¹‰à¸‚à¸²à¸¢à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbBookmarkOff,
        path: '/sales/sales-report/booking/reserved',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸£à¸–à¸ˆà¸­à¸‡',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸£à¸–à¸ˆà¸­à¸‡à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbBookmark,
        path: '/sales/sales-report/booking/unsold',
      },
    ],
  },
  {
    id: 'sales-audit',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸à¸²à¸£à¸‚à¸²à¸¢ (à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸š)',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢ (à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸š)',
    subtitle: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸—à¸¸à¸à¸›à¸£à¸°à¹€à¸ à¸—',
    description: 'à¸£à¸§à¸¡à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸³à¸«à¸£à¸±à¸šà¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¸” à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­ à¸œà¹ˆà¸­à¸™à¸Šà¸³à¸£à¸° à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­ à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œ à¹à¸¥à¸°à¸œà¸¹à¹‰à¸„à¹‰à¸³à¸›à¸£à¸°à¸à¸±à¸™',
    icon: TbChartBar,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸‚à¸²à¸¢à¸ªà¸” à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¸”à¹à¸¥à¸°à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbCurrencyBaht,
        path: '/sales/sales-report/sale-check',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸œà¹ˆà¸­à¸™ à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸œà¹ˆà¸­à¸™à¹à¸¥à¸°à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbKeyOff,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸ªà¹ˆà¸‡à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œ',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸ªà¹ˆà¸‡à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œà¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbMoneybag,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¹ˆà¸‡à¹€à¸¢à¹ˆà¸™à¸•à¹Œ',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¹ˆà¸‡à¹€à¸¢à¹ˆà¸™à¸•à¹Œà¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbHeartHandshake,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸œà¸¹à¹‰à¸„à¹‰à¸³à¸›à¸£à¸°à¸à¸±à¸™à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸œà¸¹à¹‰à¸„à¹‰à¸³à¸›à¸£à¸°à¸à¸±à¸™à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbUsersGroup,
        path: '#',
      },
    ],
  },
  {
    id: 'sales-account',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸à¸²à¸£à¸‚à¸²à¸¢ (à¸šà¸±à¸à¸Šà¸µ)',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢ (à¸šà¸±à¸à¸Šà¸µ)',
    subtitle: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¸³à¸«à¸£à¸±à¸šà¸‡à¸²à¸™à¸šà¸±à¸à¸Šà¸µ',
    description: 'à¸£à¸§à¸¡à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸³à¸«à¸£à¸±à¸šà¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¸” à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­ à¸œà¹ˆà¸­à¸™à¸Šà¸³à¸£à¸° à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­ à¹à¸¥à¸°à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œà¹€à¸žà¸·à¹ˆà¸­à¹ƒà¸Šà¹‰à¹ƒà¸™à¸‡à¸²à¸™à¸šà¸±à¸à¸Šà¸µ',
    icon: TbBuildingBank,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸‚à¸²à¸¢à¸ªà¸” à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¸”à¹à¸¥à¸°à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbCurrencyBaht,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸œà¹ˆà¸­à¸™ à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸œà¹ˆà¸­à¸™à¹à¸¥à¸°à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbKeyOff,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸ªà¹ˆà¸‡à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œ',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸ªà¹ˆà¸‡à¹„à¸Ÿà¹à¸™à¸™à¸‹à¹Œà¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbMoneybag,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¹ˆà¸‡à¹€à¸¢à¹ˆà¸™à¸•à¹Œ',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸à¸²à¸£à¸‚à¸²à¸¢à¸ªà¹ˆà¸‡à¹€à¸¢à¹ˆà¸™à¸•à¹Œà¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸ªà¸´à¸™à¸„à¹‰à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbHeartHandshake,
        path: '#',
      },
    ],
  },
  {
    id: 'customer',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸¥à¸¹à¸à¸„à¹‰à¸²à¹à¸¥à¸°à¸›à¸£à¸°à¸§à¸±à¸•à¸´',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸¥à¸¹à¸à¸„à¹‰à¸²à¹€à¸Šà¹ˆà¸™à¸›à¸£à¸°à¸§à¸±à¸•à¸´ à¸à¸²à¸£à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸£à¸«à¸±à¸ªà¸¥à¸¹à¸à¸„à¹‰à¸²',
    subtitle: 'à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸¥à¸¹à¸à¸„à¹‰à¸²à¹à¸¥à¸°à¸à¸²à¸£à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸£à¸«à¸±à¸ª',
    description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸£à¸²à¸¢à¸¥à¸°à¹€à¸­à¸µà¸¢à¸”à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸¥à¸¹à¸à¸„à¹‰à¸²à¸—à¸±à¹‰à¸‡à¹ƒà¸«à¸¡à¹ˆà¹à¸¥à¸°à¹€à¸à¹ˆà¸² à¸£à¸§à¸¡à¸–à¸¶à¸‡à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸à¸²à¸£à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸£à¸«à¸±à¸ªà¸¥à¸¹à¸à¸„à¹‰à¸²',
    icon: TbUsers,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸¥à¸¹à¸à¸„à¹‰à¸²',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸£à¸²à¸¢à¸¥à¸°à¹€à¸­à¸µà¸¢à¸”à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸¥à¸¹à¸à¸„à¹‰à¸²à¹ƒà¸«à¸¡à¹ˆà¹à¸¥à¸°à¹€à¸à¹ˆà¸²',
        icon: TbUsers,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸à¸²à¸£à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸£à¸«à¸±à¸ªà¸¥à¸¹à¸à¸„à¹‰à¸²',
        description: 'à¸ªà¹ˆà¸‡à¸­à¸­à¸à¸£à¸²à¸¢à¸‡à¸²à¸™à¸›à¸£à¸°à¸§à¸±à¸•à¸´à¸à¸²à¸£à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸£à¸«à¸±à¸ªà¸¥à¸¹à¸à¸„à¹‰à¸²à¹‚à¸”à¸¢à¸à¸£à¸­à¸à¹€à¸¥à¸‚à¸—à¸µà¹ˆà¸ªà¸±à¸à¸à¸² à¹à¸¥à¸°à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸²',
        icon: TbPasswordUser,
        path: '#',
      },
    ],
  },
  {
    id: 'contract',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸ªà¸£à¸¸à¸›à¸ªà¸±à¸à¸à¸²',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸£à¸¸à¸›à¸ªà¸±à¸à¸à¸²à¹à¸¥à¸°à¸ªà¸£à¸¸à¸›à¸£à¸²à¸¢à¹„à¸”à¹‰à¸›à¸£à¸°à¸ˆà¸³à¹€à¸”à¸·à¸­à¸™',
    subtitle: 'à¸ªà¸£à¸¸à¸›à¸ªà¸±à¸à¸à¸²à¸ªà¹ˆà¸‡à¸˜à¸™à¸²à¸„à¸²à¸£à¹à¸¥à¸°à¸£à¸²à¸¢à¹„à¸”à¹‰à¸£à¸²à¸¢à¹€à¸”à¸·à¸­à¸™',
    description: 'à¸ªà¸£à¸¸à¸›à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¸±à¸à¸à¸²à¸—à¸µà¹ˆà¸•à¹‰à¸­à¸‡à¸™à¸³à¸ªà¹ˆà¸‡à¸˜à¸™à¸²à¸„à¸²à¸£ à¹à¸¥à¸°à¸ªà¸£à¸¸à¸›à¸£à¸²à¸¢à¹„à¸”à¹‰à¸›à¸£à¸°à¸ˆà¸³à¹€à¸”à¸·à¸­à¸™à¹à¸¢à¸à¸£à¸²à¸¢à¸ªà¸±à¸à¸à¸²',
    icon: TbFilePencil,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸£à¸¸à¸›à¸ªà¸±à¸à¸à¸²à¸™à¸³à¸ªà¹ˆà¸‡à¸˜à¸™à¸²à¸„à¸²à¸£',
        description: 'à¸ªà¸£à¸¸à¸›à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ªà¸±à¸à¸à¸²à¸—à¸µà¹ˆà¸•à¹‰à¸­à¸‡à¸™à¸³à¸ªà¹ˆà¸‡à¸˜à¸™à¸²à¸„à¸²à¸£à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸¥à¸¹à¸à¸«à¸™à¸µà¹‰ à¸“ à¸§à¸±à¸™à¸—à¸µà¹ˆ à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbBuildingBank,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸£à¸¸à¸›à¸£à¸²à¸¢à¹„à¸”à¹‰à¸›à¸£à¸°à¸ˆà¸³à¹€à¸”à¸·à¸­à¸™à¸£à¸²à¸¢à¸ªà¸±à¸à¸à¸²',
        description: 'à¸ªà¸£à¸¸à¸›à¸£à¸²à¸¢à¹„à¸”à¹‰à¸›à¸£à¸°à¸ˆà¸³à¹€à¸”à¸·à¸­à¸™à¹à¸¢à¸à¸£à¸²à¸¢à¸ªà¸±à¸à¸à¸²à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸•à¹‰à¸™à¸ªà¸±à¸à¸à¸² à¸›à¸¥à¸²à¸¢à¸ªà¸±à¸à¸à¸² à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹† ',
        icon: TbFilePencil,
        path: '#',
      },
    ],
  },
  {
    id: 'other',
    categoryLabel: 'à¸«à¸¡à¸§à¸”à¸­à¸·à¹ˆà¸™à¹†',
    title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸­à¸·à¹ˆà¸™ à¹†',
    subtitle: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¹€à¸žà¸´à¹ˆà¸¡à¹€à¸•à¸´à¸¡à¸ªà¸³à¸«à¸£à¸±à¸šà¸£à¸°à¸šà¸šà¸‚à¸²à¸¢',
    description: 'à¸£à¸§à¸¡à¸£à¸²à¸¢à¸‡à¸²à¸™à¹€à¸šà¹‡à¸”à¹€à¸•à¸¥à¹‡à¸”à¸ªà¸³à¸«à¸£à¸±à¸šà¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸ªà¸–à¸²à¸™à¸°à¸ªà¸±à¸à¸à¸² à¸à¸²à¸£à¹€à¸šà¸´à¸à¸­à¸¸à¸›à¸à¸£à¸“à¹Œ à¸à¸²à¸£à¸­à¸™à¸¸à¸¡à¸±à¸•à¸´à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­ à¹à¸¥à¸°à¸ªà¸±à¸à¸à¸²à¸—à¸µà¹ˆà¸¢à¹‰à¸²à¸¢à¸­à¸­à¸à¸ˆà¸²à¸à¸£à¸°à¸šà¸š',
    icon: TbActivity,
    tone: orangeTone,
    items: [
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸–à¸²à¸™à¸°à¸ªà¸±à¸à¸à¸²à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸ªà¸–à¸²à¸™à¸°à¸ªà¸±à¸à¸à¸²à¹€à¸Šà¹ˆà¸²à¸‹à¸·à¹‰à¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¸à¸¥à¸¸à¹ˆà¸¡à¸ªà¸´à¸™à¸„à¹‰à¸² à¸à¸¥à¸¸à¹ˆà¸¡à¸¥à¸¹à¸à¸„à¹‰à¸² à¸§à¸±à¸™à¸—à¸µà¹ˆ à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbActivity,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¹€à¸šà¸´à¸à¸­à¸¸à¸›à¸à¸£à¸“à¹Œà¹à¸¥à¸°à¸‚à¸­à¸‡à¹à¸–à¸¡',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸à¸²à¸£à¹€à¸šà¸´à¸à¸­à¸¸à¸›à¸à¸£à¸“à¹Œà¹à¸¥à¸°à¸‚à¸­à¸‡à¹à¸–à¸¡à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸£à¸«à¸±à¸ªà¸¥à¸¹à¸à¸„à¹‰à¸² à¸›à¸£à¸°à¹€à¸ à¸—à¸‚à¸­à¸‡à¹à¸–à¸¡ à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbGift,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸­à¸™à¸¸à¸¡à¸±à¸•à¸´à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸à¸²à¸£à¸­à¸™à¸¸à¸¡à¸±à¸•à¸´à¸ªà¸´à¸™à¹€à¸Šà¸·à¹ˆà¸­à¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¹€à¸‡à¸·à¹ˆà¸­à¸™à¹„à¸‚ à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbFileCheck,
        path: '#',
      },
      {
        title: 'à¸£à¸²à¸¢à¸‡à¸²à¸™à¸ªà¸±à¸à¸à¸²à¸—à¸µà¹ˆà¸¢à¹‰à¸²à¸¢à¸­à¸­à¸à¸ˆà¸²à¸à¸£à¸°à¸šà¸š',
        description: 'à¸•à¸£à¸§à¸ˆà¸ªà¸­à¸šà¸ªà¸±à¸à¸à¸²à¸—à¸µà¹ˆà¸¢à¹‰à¸²à¸¢à¸­à¸­à¸à¸ˆà¸²à¸à¸£à¸°à¸šà¸šà¹‚à¸”à¸¢à¹€à¸¥à¸·à¸­à¸à¸Šà¹ˆà¸§à¸‡à¹€à¸§à¸¥à¸² à¸ªà¸²à¸‚à¸² à¹€à¸‡à¸·à¹ˆà¸­à¸™à¹„à¸‚ à¹à¸¥à¸°à¸­à¸·à¹ˆà¸™à¹†',
        icon: TbOutbound,
        path: '#',
      },
    ],
  },
];

const SalesReportHubPage = () => {
  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-500 text-white rounded-2xl shadow-lg shadow-orange-100">
                <TbChartBar size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-gray-800 tracking-tight">à¸£à¸²à¸¢à¸‡à¸²à¸™à¸£à¸°à¸šà¸šà¸à¸²à¸£à¸‚à¸²à¸¢</h1>
                <p className="text-gray-500 font-medium mt-1">
                  à¹€à¸¥à¸·à¸­à¸à¸”à¸¹à¸£à¸²à¸¢à¸‡à¸²à¸™à¸—à¸µà¹ˆà¸•à¹‰à¸­à¸‡à¸à¸²à¸£ à¹€à¸žà¸·à¹ˆà¸­à¸§à¸´à¹€à¸„à¸£à¸²à¸°à¸«à¹Œà¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹à¸¥à¸°à¸•à¸´à¸”à¸•à¸²à¸¡à¸œà¸¥à¸à¸²à¸£à¸”à¸³à¹€à¸™à¸´à¸™à¸‡à¸²à¸™à¸‚à¸­à¸‡à¸£à¸°à¸šà¸šà¸à¸²à¸£à¸‚à¸²à¸¢
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {reportCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => document.getElementById(cat.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 hover:bg-orange-500 hover:text-white text-gray-600 rounded-2xl text-[13px] font-bold border border-gray-100 transition-all shadow-sm hover:shadow-lg hover:shadow-orange-200"
              >
                <cat.icon size={18} />
                {cat.categoryLabel.replace('à¸«à¸¡à¸§à¸”', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Sections */}
      <div className="space-y-12 pb-10">
        {reportCategories.map((category) => {
          const CategoryIcon = category.icon;
          const sectionTagClassName = `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`;
          const sectionIconClassName = `p-3 rounded-2xl shadow-sm border ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.iconText}`;

          return (
            <section
              key={category.id}
              id={category.id}
              className={`scroll-mt-28 space-y-6 rounded-[32px] border bg-white p-6 shadow-sm md:p-8 ${category.tone.softBorder}`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={sectionIconClassName}>
                    <CategoryIcon size={24} />
                  </div>
                  <div>
                    <div className={sectionTagClassName}>{category.categoryLabel}</div>
                    <h2 className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</h2>
                    <p className="text-sm font-medium text-gray-500 mt-1">{category.subtitle}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500 max-w-3xl lg:text-right">{category.description}</div>
              </div>

              <div className="flex items-center gap-4">
                <div className={sectionTagClassName}>
                  <TbClockHour4 size={14} />
                  {category.items.length} à¸£à¸²à¸¢à¸à¸²à¸£à¸£à¸²à¸¢à¸‡à¸²à¸™
                </div>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((item) => {
                  const ItemIcon = item.icon;
                  const cardClassName = `group bg-white p-8 rounded-3xl border shadow-sm transition-all duration-300 active:scale-[0.98] flex flex-col items-start gap-5 relative overflow-hidden ${category.tone.softBorder} hover:shadow-xl ${category.tone.cardGlow}`;

                  return (
                    <Link key={item.title} to={item.path} className={cardClassName}>
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2 transition-colors ${category.tone.iconBg}`} />

                      <div className={`p-4 rounded-2xl transition-all duration-300 ${category.tone.iconBg} ${category.tone.iconText} group-hover:text-white group-hover:bg-orange-500 group-hover:shadow-lg group-hover:rotate-6`}>
                        <ItemIcon size={28} />
                      </div>

                      <div className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${category.tone.softBg} ${category.tone.softBorder} ${category.tone.softText}`}>
                        {category.categoryLabel}
                      </div>

                      <div className="relative z-10 w-full">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-orange-600">
                          {item.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-gray-800 transition-colors uppercase tracking-[0.1em]">
                        <span>à¹€à¸£à¸µà¸¢à¸à¸”à¸¹à¸£à¸²à¸¢à¸‡à¸²à¸™</span>
                        <TbArrowsTransferDown className="transition-all -rotate-90 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <ScrollToTop />
    </div>
  );
};

export { SalesReportHubPage as SalesReport };
export default SalesReportHubPage;

