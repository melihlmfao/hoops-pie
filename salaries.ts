import type { SalarySheet } from '../types';

/**
 * "Salary Cap Slice" puzzles — team payrolls in millions USD.
 * Figures are rounded approximations of the season's contracts; smaller
 * deals are grouped into "Rest of roster". Replace with exact payroll data
 * (e.g. from Spotrac / Basketball-Reference) when available.
 */
export const SALARY_SHEETS: SalarySheet[] = [
  {
    id: 'sal-gsw-2016-17',
    team: 'GSW',
    season: '2016-17',
    cap: 94.1,
    mysteryPlayerId: 'curry',
    players: [
      { name: 'Kevin Durant', playerId: 'durant', salary: 26.5 },
      { name: 'Klay Thompson', playerId: 'thompson', salary: 16.7 },
      { name: 'Draymond Green', salary: 15.3 },
      { name: 'Stephen Curry', playerId: 'curry', salary: 12.1 },
      { name: 'Andre Iguodala', salary: 11.1 },
      { name: 'Shaun Livingston', salary: 5.8 },
      { name: 'Rest of roster', salary: 12.4 },
    ],
  },
  {
    id: 'sal-den-2023-24',
    team: 'DEN',
    season: '2023-24',
    cap: 136.0,
    mysteryPlayerId: 'jokic',
    players: [
      { name: 'Nikola Jokić', playerId: 'jokic', salary: 47.6 },
      { name: 'Michael Porter Jr.', salary: 35.9 },
      { name: 'Jamal Murray', salary: 33.8 },
      { name: 'Aaron Gordon', salary: 22.3 },
      { name: 'Kentavious Caldwell-Pope', salary: 14.7 },
      { name: 'Rest of roster', salary: 14.5 },
    ],
  },
  {
    id: 'sal-tor-2018-19',
    team: 'TOR',
    season: '2018-19',
    cap: 101.9,
    mysteryPlayerId: 'leonard',
    players: [
      { name: 'Kyle Lowry', playerId: 'lowry', salary: 31.2 },
      { name: 'Kawhi Leonard', playerId: 'leonard', salary: 23.1 },
      { name: 'Serge Ibaka', salary: 21.5 },
      { name: 'Norman Powell', salary: 9.4 },
      { name: 'Fred VanVleet', salary: 9.0 },
      { name: 'Pascal Siakam', playerId: 'siakam', salary: 1.5 },
      { name: 'Rest of roster', salary: 30.0 },
    ],
  },
  {
    id: 'sal-okc-2016-17',
    team: 'OKC',
    season: '2016-17',
    cap: 94.1,
    mysteryPlayerId: 'westbrook',
    players: [
      { name: 'Russell Westbrook', playerId: 'westbrook', salary: 26.5 },
      { name: 'Enes Kanter', salary: 17.9 },
      { name: 'Victor Oladipo', salary: 6.6 },
      { name: 'Steven Adams', salary: 3.1 },
      { name: 'Andre Roberson', salary: 2.2 },
      { name: 'Rest of roster', salary: 34.0 },
    ],
  },
  {
    id: 'sal-bos-2023-24',
    team: 'BOS',
    season: '2023-24',
    cap: 136.0,
    mysteryPlayerId: 'tatum',
    players: [
      { name: 'Kristaps Porziņģis', salary: 36.0 },
      { name: 'Jayson Tatum', playerId: 'tatum', salary: 32.6 },
      { name: 'Jaylen Brown', playerId: 'brown', salary: 31.8 },
      { name: 'Jrue Holiday', salary: 30.0 },
      { name: 'Derrick White', salary: 18.4 },
      { name: 'Al Horford', salary: 10.0 },
      { name: 'Rest of roster', salary: 22.0 },
    ],
  },
  {
    id: 'sal-mia-2012-13',
    team: 'MIA',
    season: '2012-13',
    cap: 58.0,
    mysteryPlayerId: 'wade',
    players: [
      { name: 'LeBron James', playerId: 'james', salary: 17.5 },
      { name: 'Chris Bosh', salary: 17.5 },
      { name: 'Dwyane Wade', playerId: 'wade', salary: 17.2 },
      { name: 'Mike Miller', salary: 5.8 },
      { name: 'Udonis Haslem', salary: 4.0 },
      { name: 'Mario Chalmers', salary: 4.0 },
      { name: 'Rest of roster', salary: 14.0 },
    ],
  },
];
