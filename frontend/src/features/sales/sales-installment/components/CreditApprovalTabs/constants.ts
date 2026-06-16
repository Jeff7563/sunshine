import { TbBriefcase, TbMapPin, TbCar, TbGift, TbUser, TbAddressBook, TbPaperclip, TbHistory, TbChecklist } from 'react-icons/tb';

export const CREDIT_APPROVAL_TABS = [
  { id: 'occupation',    label: 'อาชีพ', icon: TbBriefcase },
  { id: 'address',       label: 'ที่อยู่', icon: TbMapPin },
  { id: 'productDetails',label: 'รายละเอียดสินค้า', icon: TbCar },
  { id: 'accessories',   label: 'ของแถม', icon: TbGift },
  { id: 'guarantor',     label: 'ผู้ค้ำประกัน', icon: TbUser },
  { id: 'contact',       label: 'ช่องทางติดต่อ', icon: TbAddressBook },
  { id: 'attachments',   label: 'เอกสารแนบ', icon: TbPaperclip },
  { id: 'history',       label: 'ประวัติการทำสัญญา', icon: TbHistory },
  { id: 'result',        label: 'ผลพิจารณา', icon: TbChecklist },
];