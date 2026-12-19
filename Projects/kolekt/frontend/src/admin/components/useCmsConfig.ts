import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api';
import { useAdminAuth } from './AdminContext';
import { useToast } from './AdminUI';
import type { CmsConfigMap } from '../types';

export function useCmsConfig<K extends keyof CmsConfigMap>(key: K, fallback: CmsConfigMap[K]) {
  const { toast } = useToast();
  const { refreshDraftCount } = useAdminAuth();

  const [published, setPublished] = useState<CmsConfigMap[K]>(fallback);
  const [value, setValue] = useState<CmsConfigMap[K]>(fallback);
  const [hasDraft, setHasDraft] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getConfig(key)
      .then((res) => {
        const pub = (res.published ?? fallback) as CmsConfigMap[K];
        const cur = (res.draft ?? res.published ?? fallback) as CmsConfigMap[K];
        setPublished(pub);
        setValue(cur);
        setHasDraft(res.has_draft);
        setDirty(false);
      })
      .catch((err) => toast(err.message || `Failed to load ${key}`, 'error'))
      .finally(() => setLoading(false));
  }, [key, fallback, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (next: CmsConfigMap[K] | ((prev: CmsConfigMap[K]) => CmsConfigMap[K])) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? (next as (p: CmsConfigMap[K]) => CmsConfigMap[K])(prev) : next;
      return resolved;
    });
    setDirty(true);
  };

  const saveDraft = async (customData?: CmsConfigMap[K]) => {
    const payload = customData ?? value;
    setSaving(true);
    try {
      await adminApi.saveDraft(key, payload);
      setHasDraft(true);
      setDirty(false);
      await refreshDraftCount();
      toast('Saved as draft. Visitors still see the published version.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save draft.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const publish = async (note?: string, customData?: CmsConfigMap[K]) => {
    const payload = customData ?? value;
    setPublishing(true);
    try {
      const res = await adminApi.publishConfig(key, payload, note);
      setPublished(res.published);
      setValue(res.published);
      setHasDraft(false);
      setDirty(false);
      await refreshDraftCount();
      toast('Published live to public website.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Publish failed.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const discard = async () => {
    setSaving(true);
    try {
      await adminApi.discardDraft(key);
      setValue(published);
      setHasDraft(false);
      setDirty(false);
      await refreshDraftCount();
      toast('Draft discarded.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Discard failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return {
    value,
    published,
    setValue: update,
    hasDraft,
    dirty,
    loading,
    saving,
    publishing,
    saveDraft,
    publish,
    discard,
    reload: load,
  };
}
