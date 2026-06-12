import { useState, useCallback, useMemo } from 'react';

/**
 * Hook for managing two-table vehicle selection (Source -> Target)
 */
export const useTransferVehicles = <T extends { id: number; chassis_no: string; brand: string; model_desc?: string; model_name?: string }>(
  initialSource: T[] = []
) => {
  const [sourceVehicles, setSourceVehicles] = useState<T[]>(initialSource);
  const [targetVehicles, setTargetVehicles] = useState<T[]>([]);
  const [selectedSourceIds, setSelectedSourceIds] = useState<Set<number>>(new Set());
  const [selectedTargetIds, setSelectedTargetIds] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering
  const filteredSource = useMemo(() => {
    if (!searchTerm) return sourceVehicles;
    const term = searchTerm.toLowerCase();
    return sourceVehicles.filter(v => 
      v.chassis_no.toLowerCase().includes(term) || 
      v.brand.toLowerCase().includes(term) || 
      (v.model_desc || v.model_name || '').toLowerCase().includes(term)
    );
  }, [sourceVehicles, searchTerm]);

  // Selection Logic
  const toggleSource = useCallback((id: number) => {
    setSelectedSourceIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleTarget = useCallback((id: number) => {
    setSelectedTargetIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAllSource = useCallback((select: boolean) => {
    if (select) setSelectedSourceIds(new Set(filteredSource.map(v => v.id)));
    else setSelectedSourceIds(new Set());
  }, [filteredSource]);

  const selectAllTarget = useCallback((select: boolean) => {
    if (select) setSelectedTargetIds(new Set(targetVehicles.map(v => v.id)));
    else setSelectedTargetIds(new Set());
  }, [targetVehicles]);

  // Movement Logic
  const moveToTarget = useCallback(() => {
    if (selectedSourceIds.size === 0) return;
    
    const itemsToMove = sourceVehicles.filter(v => selectedSourceIds.has(v.id));
    setTargetVehicles(prev => [...prev, ...itemsToMove]);
    setSourceVehicles(prev => prev.filter(v => !selectedSourceIds.has(v.id)));
    setSelectedSourceIds(new Set());
  }, [sourceVehicles, selectedSourceIds]);

  const moveToSource = useCallback(() => {
    if (selectedTargetIds.size === 0) return;

    const itemsToMove = targetVehicles.filter(v => selectedTargetIds.has(v.id));
    setSourceVehicles(prev => [...prev, ...itemsToMove]);
    setTargetVehicles(prev => prev.filter(v => !selectedTargetIds.has(v.id)));
    setSelectedTargetIds(new Set());
  }, [targetVehicles, selectedTargetIds]);

  const moveItemToTarget = useCallback((id: number) => {
    const item = sourceVehicles.find(v => v.id === id);
    if (!item) return;
    setTargetVehicles(prev => [...prev, item]);
    setSourceVehicles(prev => prev.filter(v => v.id !== id));
    setSelectedSourceIds(prev => { const next = new Set(prev); next.delete(id); return next; });
  }, [sourceVehicles]);

  const moveItemToSource = useCallback((id: number) => {
    const item = targetVehicles.find(v => v.id === id);
    if (!item) return;
    setSourceVehicles(prev => [...prev, item]);
    setTargetVehicles(prev => prev.filter(v => v.id !== id));
    setSelectedTargetIds(prev => { const next = new Set(prev); next.delete(id); return next; });
  }, [targetVehicles]);

  const resetSelection = useCallback((newSource: T[] = []) => {
    setSourceVehicles(newSource);
    setTargetVehicles([]);
    setSelectedSourceIds(new Set());
    setSelectedTargetIds(new Set());
  }, []);

  return {
    sourceVehicles,
    targetVehicles,
    filteredSource,
    selectedSourceIds,
    selectedTargetIds,
    searchTerm,
    setSearchTerm,
    setSourceVehicles,
    setTargetVehicles,
    toggleSource,
    toggleTarget,
    selectAllSource,
    selectAllTarget,
    moveToTarget,
    moveToSource,
    moveItemToTarget,
    moveItemToSource,
    resetSelection
  };
};
