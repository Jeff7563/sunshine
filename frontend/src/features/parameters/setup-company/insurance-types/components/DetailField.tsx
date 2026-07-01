import type { ReactNode } from "react";

const DetailField = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div>
    <label className="text-sm text-slate-500">{label}</label>
    <p className="font-medium text-slate-900">{children}</p>
  </div>
);

export default DetailField;
