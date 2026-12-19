import { useState, useCallback } from 'react';
import { useToast } from '../components/Toast';

export function useApi(apiCall) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(...args);
      setData(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'An error occurred';
      setError(message);
      showToast(message, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiCall, showToast]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
}

export function useAsyncEffect(effect, deps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useState(() => {
    let mounted = true;
    effect().then(() => {
      if (mounted) setLoading(false);
    }).catch(err => {
      if (mounted) {
        setError(err);
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, deps);

  return { loading, error };
}