import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const userEmail = 'mona@example.com';
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`
    )
      .then((data) => {
        setSuggestions(data.suggestions);
        setStatus('success');
      })
      .catch((error: Error) => {
        setStatus('error');
        setSuggestions([]);
        console.error(error);
      });
  }, []);

  return (
    <section>
      <h2>Workout suggestions</h2>
      {status === 'loading' && <p role="status">Loading workout suggestions...</p>}
      {status === 'error' && <p role="alert">Unable to load workout suggestions.</p>}
      {status === 'success' && suggestions.length === 0 && <p>No workout suggestions found.</p>}
      {status === 'success' && suggestions.length > 0 && (
        <ul>
          {suggestions.map((suggestion, index) => (
            <li key={`${suggestion.title}-${index}`}>
              {suggestion.title}: {suggestion.reason}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
