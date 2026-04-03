import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useLeaderboard() {
  const [scores,  setScores]  = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const fetchScores = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('scores')
      .select('id, player_name, score, created_at')
      .order('score', { ascending: false })
      .limit(10);
    setLoading(false);
    if (error) { setError(error.message); return; }
    setScores(data ?? []);
  }, []);

  const submitScore = useCallback(async (playerName, score) => {
    const name = playerName.trim().slice(0, 20);
    if (!name) return { error: 'Entre ton prénom !' };
    const { error } = await supabase
      .from('scores')
      .insert({ player_name: name, score });
    if (error) return { error: error.message };
    return { success: true };
  }, []);

  return { scores, loading, error, fetchScores, submitScore };
}
