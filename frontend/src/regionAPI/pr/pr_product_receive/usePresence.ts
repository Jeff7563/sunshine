/**
 * usePresence — Real-time Active User Presence Hook
 * ใช้ BroadcastChannel API เพื่อซิงค์สถานะผู้ใช้งานข้ามแท็บในเบราว์เซอร์
 * และ localStorage เพื่อเก็บรายชื่อผู้ใช้ที่ active อยู่
 */
import { useState, useEffect, useRef, useCallback } from 'react';

export type UserStatus = 'viewing' | 'editing' | 'saving' | 'approving';

export interface PresenceUser {
    id: string;
    name: string;
    status: UserStatus;
    updatedAt: number;
    avatarColor: string;
}

// Note: channel/storage are created per-pageKey inside the hook
const HEARTBEAT_MS = 4000;
const TIMEOUT_MS = 12000;

const AVATAR_COLORS = [
    '#f97316', '#8b5cf6', '#06b6d4', '#10b981',
    '#ef4444', '#3b82f6', '#f59e0b', '#ec4899',
];

function getAvatarColor(id: string): string {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length] ?? AVATAR_COLORS[0] ?? '#94a3b8';
}

// get/set moved into the hook so they can use page-scoped storage keys

// Generate a stable session ID per tab
const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function usePresence(userName: string, pageKey: string = 'receive') {
    const [users, setUsers] = useState<PresenceUser[]>([]);
    const [myStatus, setMyStatusState] = useState<UserStatus>('viewing');
    const channelRef = useRef<BroadcastChannel | null>(null);
    const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const myId = useRef(`${pageKey}-${SESSION_ID}`);
    const myColor = useRef(getAvatarColor(myId.current));

    const CHANNEL_NAME = `premiums-presence-${pageKey}`;
    const STORAGE_KEY = `premiums-presence-users-${pageKey}`;

    function getCurrentUsers(): PresenceUser[] {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch {
            return [];
        }
    }

    function setCurrentUsers(users: PresenceUser[]) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    }

    const broadcast = useCallback((status: UserStatus) => {
        const msg: PresenceUser = {
            id: myId.current,
            name: userName,
            status,
            updatedAt: Date.now(),
            avatarColor: myColor.current,
        };
        // Update localStorage
        const users = getCurrentUsers().filter(u => u.id !== myId.current);
        setCurrentUsers([...users, msg]);
        // Broadcast to other tabs
        channelRef.current?.postMessage({ type: 'UPDATE', user: msg });
    }, [userName]);

    const refreshUsers = useCallback(() => {
        const now = Date.now();
        const active = getCurrentUsers().filter(u => now - u.updatedAt < TIMEOUT_MS);
        setCurrentUsers(active);
        setUsers(active);
    }, []);

    const setMyStatus = useCallback((status: UserStatus) => {
        setMyStatusState(status);
        broadcast(status);
    }, [broadcast]);

    useEffect(() => {
        // Setup BroadcastChannel (scoped by pageKey)
        try {
            channelRef.current = new BroadcastChannel(CHANNEL_NAME);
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
            // Remove self from users (scoped)
            const remaining = getCurrentUsers().filter(u => u.id !== myId.current);
            setCurrentUsers(remaining);
            channelRef.current?.postMessage({ type: 'LEAVE', id: myId.current });
            channelRef.current?.close();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
