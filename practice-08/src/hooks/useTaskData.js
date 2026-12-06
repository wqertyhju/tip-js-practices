import { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../task-api.js';

export function useTaskData({ api: apiInstance, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);

  const [revision, setRevision] = useState(0);
  const isMounted = useRef(true);
  const mutationController = useRef(null);

  // Следим за размонтированием
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Основной эффект загрузки данных
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      setStatus('loading');
      setError(null);
      try {
        const data = await apiInstance.loadInitialData(filters, { signal: controller.signal });
        if (active) {
          setSnapshot(data);
          setStatus('ready');
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err);
          setStatus('error');
        }
      }
    }
    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [apiInstance, revision, filters.q, filters.completed, filters.priority, filters.categoryId]);

  const refresh = useCallback(() => {
    setRevision(r => r + 1);
  }, []);

  const mutate = useCallback(async (operation) => {
    if (!isMounted.current || mutationController.current) return false;
    
    const controller = new AbortController();
    mutationController.current = controller;
    setPending(true);
    setMutationError(null);

    try {
      await operation({ signal: controller.signal });
      if (isMounted.current) {
        refresh();
      }
      return true;
    } catch (err) {
      if (isMounted.current && !controller.signal.aborted) {
        setMutationError(err);
      }
      return false;
    } finally {
      if (isMounted.current) setPending(false);
      if (mutationController.current === controller) {
        mutationController.current = null;
      }
    }
  }, [refresh]);

  const saveTask = useCallback((id, value) => {
    return mutate(({ signal }) => {
      if (id) return apiInstance.updateTask(id, value, { signal });
      return apiInstance.createTask(value, { signal });
    });
  }, [apiInstance, mutate]);

  const toggleTask = useCallback((task) => {
    return mutate(({ signal }) => apiInstance.setTaskCompleted(task.id, !task.completed, { signal }));
  }, [apiInstance, mutate]);

  const deleteTask = useCallback((id) => {
    return mutate(({ signal }) => apiInstance.deleteTask(id, { signal }));
  }, [apiInstance, mutate]);

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh,
    saveTask,
    toggleTask,
    deleteTask
  };
}