/**
 * The two prompts the Worker sends to Claude. They are written here, server-side, only
 * from fields that already passed the zod request schemas — the client never sends text
 * that reaches the model except cleaned team/player names and a format enum.
 *
 * Wording is copied from legacy: the stats prompt from legacy/worker.js, the player prompt
 * from playerCard() in legacy/index.html.
 */
import type { PlayerReq, StatsFormat, StatsReq } from './schemas';

/** Format enum → the label legacy put in the prompt. */
export const FORMAT_LABEL: Record<StatsFormat, string> = {
  test: 'Test',
  odi: 'ODI',
  t20i: 'T20I',
  t20: 'T20 (all T20 matches, career)',
};

/** "22 December 2026" — the date line both legacy prompts carried. */
export const today = (d = new Date()) =>
  d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export function statsPrompt(r: StatsReq, date = today()): string {
  const format = FORMAT_LABEL[r.format];
  const { teamA, teamB, playersA, playersB } = r;
  return `You are a cricket statistician. Use web search for the latest figures (today is ${date}). Give each listed player's ${format} career statistics, and the ${format} head-to-head record between ${teamA} and ${teamB}.
${teamA}: ${playersA.join('; ')}
${teamB}: ${playersB.join('; ')}
Reply with JSON only, no prose: {"asOf":"date","players":[{"name":"exactly as listed","type":"pace"|"spin"|"none","bat":{"inns":number,"runs":number,"avg":number,"sr":number},"bowl":{"wkts":number,"avg":number,"econ":number}}],"h2h":{"matches":number,"aWins":number,"bWins":number}|null,"sources":[{"title":"","url":""}]}. "type" is the player's bowling type. aWins = ${teamA} wins. Use null for any number you cannot find; never invent figures.`;
}

export function playerPrompt(r: PlayerReq, date = today()): string {
  return `Use web search for the latest career statistics of ${r.name}, the ${r.team} cricketer (today is ${date}). Reply with JSON only, no prose: {"role":"","battingStyle":"","bowlingStyle":"","formats":[{"format":"Test"|"ODI"|"T20I"|"IPL"|"T20s","matches":number,"runs":number,"batAvg":number,"strikeRate":number,"highest":"string","hundreds":number,"fifties":number,"wickets":number,"bowlAvg":number,"economy":number,"bestBowling":"string"}],"notable":["up to 3 short career highlights or records"],"asOf":"date","sources":[{"title":"","url":""}]}. Include only formats the player has played. Use null for anything you cannot find; never invent figures.`;
}
