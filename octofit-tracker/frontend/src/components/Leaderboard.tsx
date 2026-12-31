import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => {
        setEntries(data.leaderboard);
        setStatus('success');
      })
      .catch((error: Error) => {
        setStatus('error');
        setEntries([]);
        console.error(error);
      });
  }, []);

  return (
    <section>
      <h2>Leaderboard</h2>
      {status === 'loading' && <p role="status">Loading leaderboard...</p>}
      {status === 'error' && <p role="alert">Unable to load leaderboard.</p>}
      {status === 'success' && entries.length === 0 && <p>No leaderboard rankings found.</p>}
      {status === 'success' && entries.length > 0 && (
        <ol>
          {entries.map((entry) => (
            <li key={`${entry.rank}-${entry.teamName}`}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
