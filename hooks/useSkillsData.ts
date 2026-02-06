import { useCallback, useEffect, useMemo, useState } from 'react';

import { apiFetch } from '@/lib/api';

type Skill = {
  id: string;
  name: string;
  category: string;
};

type Position = {
  id: string;
  name: string;
};

type SkillsResponse = {
  skills?: Skill[];
  categories?: string[];
};

type PositionsResponse = {
  positions?: Position[];
};

export function useSkillsData() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [skillsRes, positionsRes] = await Promise.all([
        apiFetch('/api/skills'),
        apiFetch('/api/skills?type=positions'),
      ]);

      const skillsData = (await skillsRes.json()) as SkillsResponse;
      const positionsData = (await positionsRes.json()) as PositionsResponse;

      setSkills(skillsData.skills ?? []);
      setCategories(skillsData.categories ?? []);
      setPositions(positionsData.positions ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load skills';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const skillsById = useMemo(() => {
    const map = new Map<string, Skill>();
    skills.forEach((skill) => map.set(skill.id, skill));
    return map;
  }, [skills]);

  return { skills, positions, categories, loading, error, refresh, skillsById };
}

export type { Skill, Position };
