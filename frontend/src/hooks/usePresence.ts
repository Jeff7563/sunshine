/**
 * usePresence — Global Real-time Active User Presence Hook
 * ใช้ BroadcastChannel API เพื่อซิงค์สถานะผู้ใช้งานข้ามแท็บในเบราว์เซอร์
 * และ localStorage เพื่อเก็บรายชื่อผู้ใช้ที่ active อยู่ แยกตามหน้าที่เรียกใช้งาน (pageKey)
 * 💡 คู่มือการนำไปใช้: โปรดอ่านที่ md/USE_PRESENCE_GUIDE.md
 */
import { useState, useEffect, useRef, useCallback } from 'react';

export type UserStatus = 'viewing' | 'editing' | 'saving' | 'approving';

export interface PresenceUser {
    id: string;
    name: string;
    status: UserStatus;
    updatedAt: number;
    avatarColor: string;
    companyName?: string;
    departmentName?: string;
}

const HEARTBEAT_MS = 4000;
const TIMEOUT_MS = 12000;

const AVATAR_COLORS = [
    '#f97316', '#8b5cf6', '#06b6d4', '#10b981',
    '#ef4444', '#3b82f6', '#f59e0b', '#ec4899',
];

function getAvatarColor(id: string): string {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getCurrentUsers(storageKey: string): PresenceUser[] {
    try {
        return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
        return [];
    }
}

function setCurrentUsers(storageKey: string, users: PresenceUser[]) {
    localStorage.setItem(storageKey, JSON.stringify(users));
}

// Generate a stable session ID per tab
const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function usePresence(userName: string, pageKey: string = 'global-page', companyName?: string, departmentName?: string) {
    const channelName = `presence-channel-${pageKey}`;
    const storageKey = `presence-users-${pageKey}`;

    const [users, setUsers] = useState<PresenceUser[]>([]);
    const [myStatus, setMyStatusState] = useState<UserStatus>('viewing');
    
    const channelRef = useRef<BroadcastChannel | null>(null);
    const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
    
    const myId = useRef(`${pageKey}-${SESSION_ID}`);
    const myColor = useRef(getAvatarColor(myId.current));

    const broadcast = useCallback((status: UserStatus) => {
        const msg: PresenceUser = {
            id: myId.current,
            name: userName,
            status,
            updatedAt: Date.now(),
            avatarColor: myColor.current,
            companyName,
            departmentName,
        };
        // Update localStorage
        const activeUsers = getCurrentUsers(storageKey).filter(u => u.id !== myId.current);
        setCurrentUsers(storageKey, [...activeUsers, msg]);
        // Broadcast to other tabs
        channelRef.current?.postMessage({ type: 'UPDATE', user: msg });
    }, [userName, storageKey]);

    const refreshUsers = useCallback(() => {
        const now = Date.now();
        const active = getCurrentUsers(storageKey).filter(u => now - u.updatedAt < TIMEOUT_MS);
        setCurrentUsers(storageKey, active);
        setUsers(active);
    }, [storageKey]);

    const setMyStatus = useCallback((status: UserStatus) => {
        setMyStatusState(status);
        broadcast(status);
    }, [broadcast]);

    useEffect(() => {
        // Setup BroadcastChannel
        try {
            channelRef.current = new BroadcastChannel(channelName);
            channelRef.current.onmessage = (e) => {
                if (e.data?.type === 'UPDATE' || e.data?.type === 'LEAVE') {
                    refreshUsers();
                }
            };
        } catch {
            // BroadcastChannel not supported — fall back to localStorage polling only
        }

        // Register self
        broadcast('viewing');
        refreshUsers();

        // Heartbeat
        heartbeatRef.current = setInterval(() => {
            broadcast(myStatus);
            refreshUsers();
        }, HEARTBEAT_MS);

        // Cleanup on unmount
        return () => {
            if (heartbeatRef.current) clearInterval(heartbeatRef.current);
            // Remove self from users
            const remaining = getCurrentUsers(storageKey).filter(u => u.id !== myId.current);
            setCurrentUsers(storageKey, remaining);
            channelRef.current?.postMessage({ type: 'LEAVE', id: myId.current });
            channelRef.current?.close();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [channelName, storageKey]);

    // Keep heartbeat in sync with latest status
    useEffect(() => {
        if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = setInterval(() => {
                broadcast(myStatus);
                refreshUsers();
            }, HEARTBEAT_MS);
        }
    }, [myStatus, broadcast, refreshUsers]);

    return { users, myStatus, setMyStatus, myId: myId.current };
}

export function useGlobalPresence() {
    const [globalActive, setGlobalActive] = useState<Record<string, PresenceUser[]>>({});

    useEffect(() => {
        const updateGlobal = () => {
            const active: Record<string, PresenceUser[]> = {};
            const now = Date.now();
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('presence-users-')) {
                    const pageKey = key.replace('presence-users-', '');
                    if (pageKey === 'stock-receive-new' || pageKey === 'global-page') continue;
                    
                    const allUsers = getCurrentUsers(key);
                    const activeUsers = allUsers.filter(u => now - u.updatedAt < TIMEOUT_MS);
                    
                    if (activeUsers.length > 0) {
                        active[pageKey] = activeUsers;
                    } else if (allUsers.length > 0) {
                        // All users in this key are stale, clean it up to prevent localStorage leak
                        localStorage.removeItem(key);
                    }
                }
            }
            setGlobalActive(active);
        };

        updateGlobal();
        const interval = setInterval(updateGlobal, 2000);
        
        const handleStorage = () => updateGlobal();
        window.addEventListener('storage', handleStorage);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    return globalActive;
}
