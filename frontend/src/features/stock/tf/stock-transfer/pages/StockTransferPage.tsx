import { useNavigate } from 'react-router-dom';
import { TbArrowLeft, TbArrowsTransferDown, TbTool } from 'react-icons/tb';

const StockTransferPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-full bg-white p-6 md:p-10">
            <div className="mx-auto max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 p-6 md:p-8">
                <div className="mb-4 flex items-center gap-3 text-amber-700">
                    <TbTool size={22} />
                    <h1 className="text-lg font-bold">Stock Transfer is temporarily bypassed</h1>
                </div>

                <p className="text-sm text-amber-900">
                    This page was disabled to let the app load while transfer-module conflicts are being fixed.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/stock')}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        <TbArrowLeft size={18} />
                        Back to Stock
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/stock/transfer/receiving')}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                    >
                        <TbArrowsTransferDown size={18} />
                        Open Transfer Receiving
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StockTransferPage;
