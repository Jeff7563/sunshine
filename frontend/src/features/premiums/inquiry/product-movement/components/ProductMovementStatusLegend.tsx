import { MOVEMENT_STATUS_LEGEND } from '@/regionAPI/pr/pageHooks/inquiry_product-movement/constants';

const ProductMovementStatusLegend = () => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            ความหมายสถานะ (Status)
        </p>
        <div className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MOVEMENT_STATUS_LEGEND.map(({ code, label }) => (
                <p key={code} className="text-xs text-slate-600">
                    <span className="mr-2 inline-flex min-w-[1.25rem] font-bold text-primary-600">
                        {code} :
                    </span>
                    {label}
                </p>
            ))}
        </div>
    </div>
);

export default ProductMovementStatusLegend;
