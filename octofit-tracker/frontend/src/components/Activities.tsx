import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => {
        setActivities(data.activities);
        setStatus('success');
      })
      .catch((error: Error) => {
        setStatus('error');
        setActivities([]);
        console.error(error);
      });
  }, []);

  return (
    <section>
      <h2>Activities</h2>
      {status === 'loading' && <p role="status">Loading activities...</p>}
      {status === 'error' && <p role="alert">Unable to load activities.</p>}
      {status === 'success' && activities.length === 0 && <p>No activities found.</p>}
      {status === 'success' && activities.length > 0 && (
        <ul>
          {activities.map((activity, index) => (
            <li key={`${activity.type}-${index}`}>
              {activity.type}: {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
