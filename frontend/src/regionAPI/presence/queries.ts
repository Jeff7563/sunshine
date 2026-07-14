/**
 * usePresence — Global Real-time Active User Presence Hook
 * ใช้ Redis Backend เพื่อซิงค์สถานะผู้ใช้งานข้ามเครื่อง
 * 💡 คู่มือการนำไปใช้: โปรดอ่านที่ md/USE_PRESENCE_GUIDE.md
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { presenceAPI } from './api';
import type { PresenceUser as ApiPresenceUser, UserStatus } from './types';

export type { UserStatus };

export interface PresenceUser extends ApiPresenceUser {
    updatedAt: number;
}

const HEARTBEAT_MS = 4000;

const AVATAR_COLORS = [
    '#f97316', '#8b5cf6', '#06b6d4', '#10b981',
    '#ef4444', '#3b82f6', '#f59e0b', '#ec4899',
];

function getAvatarColor(id: string): string {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length] || '#f97316';
}

// Generate a stable session ID per tab
const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function usePresence(
  displayName: string,
  pageKey: string = 'global-page',
  _companyName?: string | null,
  _departmentName?: string | null,
  employeeCode?: string | null,
) {
    const [users, setUsers] = useState<PresenceUser[]>([]);
    const [myStatus, setMyStatusState] = useState<UserStatus>('viewing');
    
    const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const myId = useRef(`${pageKey}-${SESSION_ID}`);
    const myColor = useRef(getAvatarColor(myId.current));
    const profileRef = useRef({ displayName, employeeCode });
    profileRef.current = { displayName, employeeCode };

    const broadcast = useCallback(async (status: UserStatus) => {
        try {
            const { displayName, employeeCode } = profileRef.current;
            const encodedName = employeeCode && displayName && employeeCode !== displayName
              ? `[${employeeCode}] ${displayName}`
              : displayName;

            const activeUsers = await presenceAPI.heartbeat({
                page_key: pageKey,
                status,
                avatar_color: myColor.current,
                employee_code: employeeCode ?? undefined,
                display_name: displayName,
                name: encodedName,
            });
            // Map updated_at from snake_case API to camelCase frontend expectations
            setUsers(activeUsers.map(u => ({ ...u, updatedAt: (u as any).updated_at })));
        } catch (err) {
            console.error('Failed to send presence heartbeat', err);
        }
    }, [pageKey]);

    const setMyStatus = useCallback((status: UserStatus) => {
        setMyStatusState(status);
        broadcast(status);
    }, [broadcast]);

    useEffect(() => {
        // Initial heartbeat
        broadcast('viewing');

        // Setup polling heartbeat
        heartbeatRef.current = setInterval(() => {
            broadcast(myStatus);
        }, HEARTBEAT_MS);

        // Cleanup on unmount
        return () => {
            if (heartbeatRef.current) clearInterval(heartbeatRef.current);
            presenceAPI.leave({ page_key: pageKey });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pageKey]);

    // Keep heartbeat in sync with latest status
    useEffect(() => {
        if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = setInterval(() => {
                broadcast(myStatus);
            }, HEARTBEAT_MS);
        }
    }, [myStatus, broadcast]);

    return { users, myStatus, setMyStatus, myId: myId.current };
}

export function useGlobalPresence() {
    const [globalActive, setGlobalActive] = useState<Record<string, PresenceUser[]>>({});

    useEffect(() => {
        const fetchGlobal = async () => {
            try {
                const active = await presenceAPI.getGlobalActive();
                // We should map updated_at to updatedAt for global users too
                const mappedActive: Record<string, PresenceUser[]> = {};
                for (const key in active) {
                    const usersArray = active[key] || [];
                    mappedActive[key] = usersArray.map(u => ({ ...u, updatedAt: (u as any).updated_at || (u as any).updatedAt }));
                }
                setGlobalActive(mappedActive);
            } catch (err) {
                console.error('Failed to fetch global presence', err);
            }
        };

        fetchGlobal();
        const interval = setInterval(fetchGlobal, 4000);
        
        return () => clearInterval(interval);
    }, []);

    return globalActive;
}
