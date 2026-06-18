import { useState, useEffect, useCallback } from "react";

export interface AccessoryMovement {
  id: number;
  formatted_date: string;
  movement_type: "RECEIVE" | "TRANSFER" | "ADJUST";
  display_name: string;
  brand_name: string;
  source_name: string;
  destination_name: string;
  quantity: number;
  status: string;
}

export function useAccessoryMovement() {
  const [movements, setMovements] = useState<AccessoryMovement[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: replace with actual API call
      // const res = await api.get('/stock/accessory-movement');
      // setMovements(res.data);
      setMovements([]);
    } catch (err) {
      console.error("Failed to fetch accessory movements", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { movements, loading, refetch: fetchData };
}
