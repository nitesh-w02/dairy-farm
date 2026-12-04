"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/app/lib/api";

const notifyFarmDataChanged = () => window.dispatchEvent(new Event("farm-data-changed"));

export default function useApiRecords(endpoint) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(endpoint);
      setRecords(data.records || []);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (payload) => {
    const { data } = await api.post(endpoint, payload);
    setRecords((current) => [...current, data.record]);
    notifyFarmDataChanged();
    return data.record;
  };

  const update = async (id, payload) => {
    const { data } = await api.patch(`${endpoint}/${id}`, payload);
    setRecords((current) => current.map((record) => record._id === id ? data.record : record));
    notifyFarmDataChanged();
    return data.record;
  };

  const remove = async (id) => {
    await api.delete(`${endpoint}/${id}`);
    setRecords((current) => current.filter((record) => record._id !== id));
    notifyFarmDataChanged();
  };

  return { records, setRecords, loading, load, create, update, remove };
}
