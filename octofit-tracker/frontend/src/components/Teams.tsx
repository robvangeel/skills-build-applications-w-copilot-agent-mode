import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name: string;
  mascot?: string;
  members?: Array<string | { name?: string; email?: string }>;
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => {
        setTeams(data.teams);
        setStatus('success');
      })
      .catch((error: Error) => {
        setStatus('error');
        setTeams([]);
        console.error(error);
      });
  }, []);

  return (
    <section>
      <h2>Teams</h2>
      {status === 'loading' && <p role="status">Loading teams...</p>}
      {status === 'error' && <p role="alert">Unable to load teams.</p>}
      {status === 'success' && teams.length === 0 && <p>No teams found.</p>}
      {status === 'success' && teams.length > 0 && (
        <ul>
          {teams.map((team, index) => {
            const members = team.members?.map((member) =>
              typeof member === 'string' ? member : member.name ?? member.email ?? 'Unknown member'
            );
            return (
              <li key={`${team.name}-${index}`}>
                {team.name}{team.mascot ? ` (${team.mascot})` : ''}
                {members && members.length > 0 ? ` - ${members.join(', ')}` : ''}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
