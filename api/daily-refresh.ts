import { handleSchedule } from '@vercel/schedules';

const MAX_STALE_MS = 6 * 60 * 60 * 1000; // 6 h guard against delayed backlog replay

export const POST = handleSchedule(async (metadata) => {
  const now = Date.now();
  const scheduledMs = metadata.scheduledAt.getTime();
  const lagMs = now - scheduledMs;

  console.log(
    `[daily-energy-refresh] executionId=${metadata.executionId} scheduledAt=${metadata.scheduledAt.toISOString()} lagMs=${lagMs}`
  );

  if (lagMs > MAX_STALE_MS) {
    console.log(
      `[daily-energy-refresh] Skipping stale occurrence (lagMs=${lagMs} > ${MAX_STALE_MS}).`
    );
    return;
  }

  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!deployHookUrl) {
    throw new Error('Missing VERCEL_DEPLOY_HOOK_URL environment variable');
  }

  const response = await fetch(deployHookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'hogar-energetico-3d-daily-schedule/1.0',
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `Deploy Hook failed with HTTP ${response.status}: ${body.slice(0, 200)}`
    );
  }

  const result = await response.json().catch(() => ({}));
  console.log(
    '[daily-energy-refresh] Triggered production rebuild successfully:',
    JSON.stringify(result)
  );
});
