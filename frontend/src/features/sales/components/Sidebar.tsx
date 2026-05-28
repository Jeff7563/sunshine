import React from 'react';

interface SidebarProps {
    activeTab: string;
    setActiveTab: React.Dispatch<React.SetStateAction<string>>;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
    const tabs = ['users', 'roles', 'modules', 'resources', 'actions', 'matrix'];

    return (
        <aside className="w-full max-w-[240px] rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="space-y-2">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        className={`w-full text-left rounded-2xl px-3 py-2 text-sm font-semibold transition ${activeTab === tab ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-50'}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>
        </aside>
    );
}
