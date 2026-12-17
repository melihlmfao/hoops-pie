import type { TeamInfo } from '../types';

/** Team table. Conference reflects the franchise's conference in the seasons used by the data set. */
export const TEAMS: Record<string, TeamInfo> = {
  ATL: { abbr: 'ATL', name: 'Atlanta Hawks', conference: 'East', color: '#e03a3e' },
  BOS: { abbr: 'BOS', name: 'Boston Celtics', conference: 'East', color: '#007a33' },
  CHA: { abbr: 'CHA', name: 'Charlotte Hornets', conference: 'East', color: '#1d1160' },
  CHI: { abbr: 'CHI', name: 'Chicago Bulls', conference: 'East', color: '#ce1141' },
  CLE: { abbr: 'CLE', name: 'Cleveland Cavaliers', conference: 'East', color: '#860038' },
  DAL: { abbr: 'DAL', name: 'Dallas Mavericks', conference: 'West', color: '#00538c' },
  DEN: { abbr: 'DEN', name: 'Denver Nuggets', conference: 'West', color: '#0e2240' },
  DET: { abbr: 'DET', name: 'Detroit Pistons', conference: 'East', color: '#c8102e' },
  GSW: { abbr: 'GSW', name: 'Golden State Warriors', conference: 'West', color: '#1d428a' },
  HOU: { abbr: 'HOU', name: 'Houston Rockets', conference: 'West', color: '#ce1141' },
  IND: { abbr: 'IND', name: 'Indiana Pacers', conference: 'East', color: '#002d62' },
  LAC: { abbr: 'LAC', name: 'LA Clippers', conference: 'West', color: '#c8102e' },
  LAL: { abbr: 'LAL', name: 'Los Angeles Lakers', conference: 'West', color: '#552583' },
  MEM: { abbr: 'MEM', name: 'Memphis Grizzlies', conference: 'West', color: '#5d76a9' },
  MIA: { abbr: 'MIA', name: 'Miami Heat', conference: 'East', color: '#98002e' },
  MIL: { abbr: 'MIL', name: 'Milwaukee Bucks', conference: 'East', color: '#00471b' },
  MIN: { abbr: 'MIN', name: 'Minnesota Timberwolves', conference: 'West', color: '#0c2340' },
  NOH: { abbr: 'NOH', name: 'New Orleans Hornets', conference: 'West', color: '#00778b' },
  NOP: { abbr: 'NOP', name: 'New Orleans Pelicans', conference: 'West', color: '#0c2340' },
  NYK: { abbr: 'NYK', name: 'New York Knicks', conference: 'East', color: '#f58426' },
  OKC: { abbr: 'OKC', name: 'Oklahoma City Thunder', conference: 'West', color: '#007ac1' },
  ORL: { abbr: 'ORL', name: 'Orlando Magic', conference: 'East', color: '#0077c0' },
  PHI: { abbr: 'PHI', name: 'Philadelphia 76ers', conference: 'East', color: '#006bb6' },
  PHX: { abbr: 'PHX', name: 'Phoenix Suns', conference: 'West', color: '#e56020' },
  POR: { abbr: 'POR', name: 'Portland Trail Blazers', conference: 'West', color: '#e03a3e' },
  SAC: { abbr: 'SAC', name: 'Sacramento Kings', conference: 'West', color: '#5a2d81' },
  SAS: { abbr: 'SAS', name: 'San Antonio Spurs', conference: 'West', color: '#8a8d8f' },
  SEA: { abbr: 'SEA', name: 'Seattle SuperSonics', conference: 'West', color: '#00653a' },
  TOR: { abbr: 'TOR', name: 'Toronto Raptors', conference: 'East', color: '#ce1141' },
  UTA: { abbr: 'UTA', name: 'Utah Jazz', conference: 'West', color: '#002b5c' },
  WAS: { abbr: 'WAS', name: 'Washington Wizards', conference: 'East', color: '#002b5c' },
};

export const teamName = (abbr: string) => TEAMS[abbr]?.name ?? abbr;
