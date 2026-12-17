import type { PlayerSeason, Position } from '../types';
import { TEAMS } from './teams';

/**
 * NBA player-season data set.
 *
 * Box-score averages (PPG/RPG/APG, FG%, 3P%, FT%) follow the published season
 * lines, rounded. The scoring breakdown (share of points from 3PT / mid-range /
 * paint / free throws) is an ESTIMATE derived from made threes and free throws,
 * with the remaining 2-point points split by shot profile. To plug in official
 * tracking data later, just replace the `sc` array of a row — everything else
 * (puzzles, hints, duel rounds) is derived from these rows.
 *
 * Row format:
 * [playerId, name, team, season, pos, detailedPos, jersey, [draftYear, round, pick],
 *  ppg, rpg, apg, fg%, 3p%, ft%, [3PT, MID, PAINT, FT], allStar, note?]
 */
type Row = [
  string, string, string, string, Position, string, number, [number, 0 | 1 | 2, number],
  number, number, number, number, number, number, [number, number, number, number], boolean, string?
];

const ROWS: Row[] = [
  // ── Modern stars ──
  ['curry', 'Stephen Curry', 'GSW', '2015-16', 'G', 'PG', 30, [2009, 1, 7], 30.1, 5.4, 6.7, 50.4, 45.4, 90.8, [51, 12, 22, 15], true, 'Unanimous MVP · 402 threes (record)'],
  ['curry', 'Stephen Curry', 'GSW', '2016-17', 'G', 'PG', 30, [2009, 1, 7], 25.3, 4.5, 6.6, 46.8, 41.1, 89.8, [49, 10, 25, 16], true, 'NBA champion'],
  ['curry', 'Stephen Curry', 'GSW', '2020-21', 'G', 'PG', 30, [2009, 1, 7], 32.0, 5.5, 5.8, 48.2, 42.1, 91.6, [51, 9, 22, 18], true, 'Scoring title'],
  ['thompson', 'Klay Thompson', 'GSW', '2015-16', 'G', 'SG', 11, [2011, 1, 11], 22.1, 3.8, 2.1, 47.0, 42.5, 87.3, [47, 24, 17, 12], true],
  ['durant', 'Kevin Durant', 'OKC', '2013-14', 'F', 'SF', 35, [2007, 1, 2], 32.0, 7.4, 5.5, 50.3, 39.1, 87.3, [22, 27, 24, 27], true, 'MVP · Scoring title'],
  ['durant', 'Kevin Durant', 'GSW', '2016-17', 'F', 'SF', 35, [2007, 1, 2], 25.1, 8.3, 4.8, 53.7, 37.5, 87.5, [23, 22, 33, 22], true, 'Finals MVP'],
  ['durant', 'Kevin Durant', 'PHX', '2023-24', 'F', 'PF', 35, [2007, 1, 2], 27.1, 6.6, 5.0, 52.3, 41.3, 85.6, [24, 32, 24, 20], true],
  ['james', 'LeBron James', 'MIA', '2012-13', 'F', 'SF', 6, [2003, 1, 1], 26.8, 8.0, 7.3, 56.5, 40.6, 75.3, [15, 13, 52, 20], true, 'MVP · Finals MVP'],
  ['james', 'LeBron James', 'CLE', '2017-18', 'F', 'SF', 23, [2003, 1, 1], 27.5, 8.6, 9.1, 54.2, 36.7, 73.1, [20, 13, 50, 17], true, 'Played all 82 games'],
  ['james', 'LeBron James', 'LAL', '2019-20', 'F', 'SF', 23, [2003, 1, 1], 25.3, 7.8, 10.2, 49.3, 34.8, 69.3, [26, 10, 48, 16], true, 'Assists leader · Finals MVP'],
  ['antetokounmpo', 'Giannis Antetokounmpo', 'MIL', '2018-19', 'F', 'PF', 34, [2013, 1, 15], 27.7, 12.5, 5.9, 57.8, 25.6, 72.9, [8, 5, 62, 25], true, 'MVP'],
  ['antetokounmpo', 'Giannis Antetokounmpo', 'MIL', '2020-21', 'F', 'PF', 34, [2013, 1, 15], 28.1, 11.0, 5.9, 56.9, 30.3, 68.5, [12, 6, 58, 24], true, 'Finals MVP'],
  ['jokic', 'Nikola Jokić', 'DEN', '2021-22', 'C', 'C', 15, [2014, 2, 41], 27.1, 13.8, 7.9, 58.3, 33.7, 81.0, [15, 12, 55, 18], true, 'MVP'],
  ['jokic', 'Nikola Jokić', 'DEN', '2023-24', 'C', 'C', 15, [2014, 2, 41], 26.4, 12.4, 9.0, 58.3, 35.9, 81.7, [12, 14, 56, 18], true, 'MVP'],
  ['embiid', 'Joel Embiid', 'PHI', '2022-23', 'C', 'C', 21, [2014, 1, 3], 33.1, 10.2, 4.2, 54.8, 33.0, 85.7, [9, 27, 34, 30], true, 'MVP · Scoring title'],
  ['harden', 'James Harden', 'HOU', '2017-18', 'G', 'SG', 13, [2009, 1, 3], 30.4, 5.4, 8.8, 44.9, 36.7, 85.8, [36, 4, 32, 28], true, 'MVP · Scoring title'],
  ['harden', 'James Harden', 'HOU', '2018-19', 'G', 'SG', 13, [2009, 1, 3], 36.1, 6.6, 7.5, 44.2, 36.8, 87.9, [40, 3, 30, 27], true, 'Scoring title'],
  ['westbrook', 'Russell Westbrook', 'OKC', '2016-17', 'G', 'PG', 0, [2008, 1, 4], 31.6, 10.7, 10.4, 42.5, 34.3, 84.5, [23, 14, 35, 28], true, 'MVP · Averaged a triple-double'],
  ['leonard', 'Kawhi Leonard', 'TOR', '2018-19', 'F', 'SF', 2, [2011, 1, 15], 26.6, 7.3, 3.3, 49.6, 37.1, 85.4, [21, 28, 29, 22], true, 'Finals MVP'],
  ['doncic', 'Luka Dončić', 'DAL', '2019-20', 'G', 'PG', 77, [2018, 1, 3], 28.8, 9.4, 8.8, 46.3, 31.6, 75.8, [29, 8, 39, 24], true],
  ['doncic', 'Luka Dončić', 'DAL', '2023-24', 'G', 'PG', 77, [2018, 1, 3], 33.9, 9.2, 9.8, 48.7, 38.2, 78.6, [36, 12, 32, 20], true, 'Scoring title'],
  ['tatum', 'Jayson Tatum', 'BOS', '2022-23', 'F', 'SF', 0, [2017, 1, 3], 30.1, 8.8, 4.6, 46.6, 35.0, 85.4, [32, 12, 32, 24], true],
  ['tatum', 'Jayson Tatum', 'BOS', '2023-24', 'F', 'SF', 0, [2017, 1, 3], 26.9, 8.1, 4.9, 47.1, 37.6, 83.3, [35, 12, 34, 19], true, 'NBA champion'],
  ['brown', 'Jaylen Brown', 'BOS', '2023-24', 'G', 'SG', 7, [2016, 1, 3], 23.0, 5.5, 3.6, 49.9, 35.4, 70.3, [27, 14, 48, 11], true, 'Finals MVP'],
  ['butler', 'Jimmy Butler', 'MIA', '2022-23', 'F', 'SF', 22, [2011, 1, 30], 22.9, 5.9, 5.3, 53.9, 35.0, 85.0, [8, 18, 42, 32], true],
  ['davis', 'Anthony Davis', 'NOP', '2017-18', 'F', 'PF', 23, [2012, 1, 1], 28.1, 11.1, 2.3, 53.4, 34.0, 82.8, [7, 22, 47, 24], true],
  ['davis', 'Anthony Davis', 'LAL', '2019-20', 'F', 'PF', 3, [2012, 1, 1], 26.1, 9.3, 3.2, 50.3, 33.0, 84.6, [14, 18, 42, 26], true, 'NBA champion'],
  ['sga', 'Shai Gilgeous-Alexander', 'OKC', '2023-24', 'G', 'PG', 2, [2018, 1, 11], 30.1, 5.5, 6.2, 53.5, 35.3, 87.4, [13, 28, 34, 25], true],
  ['sga', 'Shai Gilgeous-Alexander', 'OKC', '2024-25', 'G', 'PG', 2, [2018, 1, 11], 32.7, 5.0, 6.4, 51.9, 37.5, 89.8, [19, 26, 31, 24], true, 'MVP · Scoring title · Finals MVP'],
  ['edwards', 'Anthony Edwards', 'MIN', '2023-24', 'G', 'SG', 5, [2020, 1, 1], 25.9, 5.4, 5.1, 46.1, 35.7, 83.6, [28, 17, 36, 19], true],
  ['edwards', 'Anthony Edwards', 'MIN', '2024-25', 'G', 'SG', 5, [2020, 1, 1], 27.6, 5.7, 4.5, 44.7, 39.5, 83.7, [44, 10, 28, 18], true, 'Led NBA in made threes'],
  ['wembanyama', 'Victor Wembanyama', 'SAS', '2023-24', 'C', 'C', 1, [2023, 1, 1], 21.4, 10.6, 3.9, 46.5, 32.5, 79.6, [25, 12, 48, 15], false, 'Rookie of the Year'],
  ['booker', 'Devin Booker', 'PHX', '2022-23', 'G', 'SG', 1, [2015, 1, 13], 27.8, 4.5, 5.5, 49.4, 35.1, 85.5, [23, 35, 22, 20], false],
  ['mitchell', 'Donovan Mitchell', 'CLE', '2023-24', 'G', 'SG', 45, [2017, 1, 13], 26.6, 5.1, 6.1, 46.2, 36.8, 86.5, [37, 12, 34, 17], true],
  ['morant', 'Ja Morant', 'MEM', '2021-22', 'G', 'PG', 12, [2019, 1, 2], 27.4, 5.7, 6.7, 49.3, 34.4, 76.1, [16, 10, 56, 18], true, 'Most Improved Player'],
  ['williamson', 'Zion Williamson', 'NOP', '2020-21', 'F', 'PF', 1, [2019, 1, 1], 27.0, 7.2, 3.7, 61.1, 29.4, 69.8, [2, 5, 70, 23], true],
  ['young', 'Trae Young', 'ATL', '2021-22', 'G', 'PG', 11, [2018, 1, 5], 28.4, 3.7, 9.7, 46.0, 38.2, 90.4, [33, 18, 26, 23], true],
  ['george', 'Paul George', 'OKC', '2018-19', 'F', 'SF', 13, [2010, 1, 10], 28.0, 8.2, 4.1, 43.8, 38.6, 83.9, [41, 13, 25, 21], true, 'Steals leader'],
  ['lillard', 'Damian Lillard', 'POR', '2019-20', 'G', 'PG', 0, [2012, 1, 6], 30.0, 4.3, 8.0, 46.3, 40.1, 88.8, [41, 7, 29, 23], true],
  ['lillard', 'Damian Lillard', 'POR', '2022-23', 'G', 'PG', 0, [2012, 1, 6], 32.2, 4.8, 7.3, 46.3, 37.1, 91.4, [39, 6, 28, 27], true, '71-point game'],
  ['irving', 'Kyrie Irving', 'CLE', '2016-17', 'G', 'PG', 2, [2011, 1, 1], 25.2, 3.2, 5.8, 47.3, 40.1, 90.5, [30, 22, 30, 18], true],
  ['beal', 'Bradley Beal', 'WAS', '2020-21', 'G', 'SG', 3, [2012, 1, 3], 31.3, 4.7, 4.4, 48.5, 34.9, 88.9, [21, 25, 32, 22], true],
  ['towns', 'Karl-Anthony Towns', 'MIN', '2021-22', 'C', 'C', 32, [2015, 1, 1], 24.6, 9.8, 3.6, 52.9, 41.0, 82.2, [24, 14, 42, 20], true, '3-Point Contest champion'],
  ['siakam', 'Pascal Siakam', 'TOR', '2019-20', 'F', 'PF', 43, [2016, 1, 27], 22.9, 7.3, 3.5, 45.3, 35.9, 79.2, [29, 14, 42, 15], true],
  ['brunson', 'Jalen Brunson', 'NYK', '2023-24', 'G', 'PG', 11, [2018, 2, 33], 28.7, 3.6, 6.7, 47.9, 40.1, 84.7, [28, 26, 26, 20], true],
  ['haliburton', 'Tyrese Haliburton', 'IND', '2023-24', 'G', 'PG', 0, [2020, 1, 12], 20.1, 3.9, 10.9, 47.7, 36.4, 85.5, [42, 10, 34, 14], true, 'Assists leader'],
  ['banchero', 'Paolo Banchero', 'ORL', '2023-24', 'F', 'PF', 5, [2022, 1, 1], 22.6, 6.9, 5.4, 45.5, 33.9, 72.7, [19, 19, 40, 22], true],
  ['sabonis', 'Domantas Sabonis', 'SAC', '2022-23', 'C', 'C', 10, [2016, 1, 11], 19.1, 12.3, 7.3, 61.5, 37.3, 74.2, [5, 6, 68, 21], true, 'Rebounds leader'],
  ['adebayo', 'Bam Adebayo', 'MIA', '2022-23', 'C', 'C', 13, [2017, 1, 14], 20.4, 9.2, 3.2, 54.0, 8.3, 80.6, [0, 38, 44, 18], true],
  ['fox', "De'Aaron Fox", 'SAC', '2022-23', 'G', 'PG', 5, [2017, 1, 5], 25.0, 4.2, 6.1, 51.2, 32.4, 78.0, [19, 16, 45, 20], true, 'Clutch Player of the Year'],
  ['cunningham', 'Cade Cunningham', 'DET', '2024-25', 'G', 'PG', 2, [2021, 1, 1], 26.1, 6.1, 9.1, 46.9, 35.6, 84.6, [24, 22, 36, 18], true],
  ['lavine', 'Zach LaVine', 'CHI', '2020-21', 'G', 'SG', 8, [2014, 1, 13], 27.4, 5.0, 4.9, 50.7, 41.9, 84.9, [37, 12, 34, 17], true],
  ['gobert', 'Rudy Gobert', 'UTA', '2018-19', 'C', 'C', 27, [2013, 1, 27], 15.9, 12.9, 2.0, 66.9, 0, 63.6, [0, 1, 76, 23], false, 'Defensive Player of the Year'],
  ['lowry', 'Kyle Lowry', 'TOR', '2016-17', 'G', 'PG', 7, [2006, 1, 24], 22.4, 4.8, 7.0, 46.4, 41.2, 81.9, [43, 10, 26, 21], true],
  ['derozan', 'DeMar DeRozan', 'TOR', '2016-17', 'G', 'SG', 10, [2009, 1, 9], 27.3, 5.2, 3.9, 46.7, 26.6, 84.2, [4, 45, 24, 27], true],
  ['derozan', 'DeMar DeRozan', 'CHI', '2021-22', 'F', 'SF', 11, [2009, 1, 9], 27.9, 5.2, 4.9, 50.4, 35.2, 87.7, [8, 44, 21, 27], true],
  ['walker', 'Kemba Walker', 'CHA', '2018-19', 'G', 'PG', 15, [2011, 1, 9], 25.6, 4.4, 5.9, 43.4, 35.6, 84.4, [37, 14, 30, 19], true],
  ['love', 'Kevin Love', 'MIN', '2013-14', 'F', 'PF', 42, [2008, 1, 5], 26.1, 12.5, 4.4, 45.7, 37.6, 82.1, [29, 13, 33, 25], true],
  ['griffin', 'Blake Griffin', 'LAC', '2013-14', 'F', 'PF', 32, [2009, 1, 1], 24.1, 9.5, 3.9, 52.8, 27.3, 71.5, [2, 24, 50, 24], true],
  // ── 2000s / 2010s ──
  ['bryant', 'Kobe Bryant', 'LAL', '2005-06', 'G', 'SG', 8, [1996, 1, 13], 35.4, 5.3, 4.5, 45.0, 34.7, 85.0, [19, 33, 23, 25], true, 'Scoring title · 81-point game'],
  ['bryant', 'Kobe Bryant', 'LAL', '2008-09', 'G', 'SG', 24, [1996, 1, 13], 26.8, 5.2, 4.9, 46.7, 35.1, 85.6, [16, 36, 26, 22], true, 'Finals MVP'],
  ['nowitzki', 'Dirk Nowitzki', 'DAL', '2006-07', 'F', 'PF', 41, [1998, 1, 9], 24.6, 8.9, 3.4, 50.2, 41.6, 90.4, [11, 40, 23, 26], true, 'MVP · 50-40-90'],
  ['duncan', 'Tim Duncan', 'SAS', '2002-03', 'F', 'PF', 21, [1997, 1, 1], 23.3, 12.9, 3.9, 51.3, 27.3, 71.0, [0, 22, 55, 23], true, 'MVP · Finals MVP'],
  ['oneal', "Shaquille O'Neal", 'LAL', '1999-00', 'C', 'C', 34, [1992, 1, 1], 29.7, 13.6, 3.8, 57.4, 0, 52.4, [0, 4, 78, 18], true, 'MVP · Finals MVP · Scoring title'],
  ['iverson', 'Allen Iverson', 'PHI', '2000-01', 'G', 'SG', 3, [1996, 1, 1], 31.1, 3.8, 4.6, 42.0, 32.0, 81.4, [13, 30, 30, 27], true, 'MVP · Scoring title'],
  ['nash', 'Steve Nash', 'PHX', '2005-06', 'G', 'PG', 13, [1996, 1, 15], 18.8, 4.2, 10.5, 51.2, 43.9, 92.1, [30, 26, 30, 14], true, 'MVP (back-to-back)'],
  ['paul', 'Chris Paul', 'NOH', '2007-08', 'G', 'PG', 3, [2005, 1, 4], 21.1, 4.0, 11.6, 48.8, 36.9, 85.1, [16, 34, 30, 20], true, 'Assists & steals leader'],
  ['wade', 'Dwyane Wade', 'MIA', '2008-09', 'G', 'SG', 3, [2003, 1, 5], 30.2, 5.0, 7.5, 49.1, 31.7, 76.5, [11, 25, 39, 25], true, 'Scoring title'],
  ['wade', 'Dwyane Wade', 'MIA', '2012-13', 'G', 'SG', 3, [2003, 1, 5], 21.2, 5.0, 5.1, 52.1, 25.8, 72.5, [1, 24, 56, 19], true, 'NBA champion'],
  ['rose', 'Derrick Rose', 'CHI', '2010-11', 'G', 'PG', 1, [2008, 1, 1], 25.0, 4.1, 7.7, 44.5, 33.2, 85.8, [19, 22, 36, 23], true, 'Youngest MVP'],
  ['anthony', 'Carmelo Anthony', 'NYK', '2012-13', 'F', 'SF', 7, [2003, 1, 3], 28.7, 6.9, 2.6, 44.9, 37.9, 83.0, [25, 30, 23, 22], true, 'Scoring title'],
  ['garnett', 'Kevin Garnett', 'BOS', '2007-08', 'F', 'PF', 5, [1995, 1, 5], 18.8, 9.2, 3.4, 53.9, 0, 80.1, [1, 55, 24, 20], true, 'Defensive Player of the Year · Champion'],
  ['pierce', 'Paul Pierce', 'BOS', '2007-08', 'F', 'SF', 34, [1998, 1, 10], 19.6, 5.1, 4.5, 46.4, 39.2, 84.3, [26, 20, 26, 28], true, 'Finals MVP'],
  ['parker', 'Tony Parker', 'SAS', '2012-13', 'G', 'PG', 9, [2001, 1, 28], 20.3, 3.0, 7.6, 52.2, 35.3, 84.5, [5, 30, 46, 19], true],
  ['howard', 'Dwight Howard', 'ORL', '2010-11', 'C', 'C', 12, [2004, 1, 1], 22.9, 14.1, 1.4, 59.3, 0, 59.6, [0, 3, 70, 27], true, 'Defensive Player of the Year'],
  ['mcgrady', 'Tracy McGrady', 'ORL', '2002-03', 'G', 'SG', 1, [1997, 1, 9], 32.1, 6.5, 5.5, 45.7, 38.6, 79.3, [21, 32, 25, 22], true, 'Scoring title'],
  ['carter', 'Vince Carter', 'TOR', '2000-01', 'G', 'SG', 15, [1998, 1, 5], 27.6, 5.5, 3.9, 46.0, 40.8, 76.5, [23, 28, 31, 18], true],
  ['allen', 'Ray Allen', 'SEA', '2006-07', 'G', 'SG', 34, [1996, 1, 5], 26.4, 4.5, 4.1, 43.8, 37.2, 90.3, [34, 24, 21, 21], true],
  ['gasol', 'Pau Gasol', 'LAL', '2009-10', 'F', 'PF', 16, [2001, 1, 3], 18.3, 11.3, 3.4, 53.6, 0, 79.0, [0, 26, 50, 24], true, 'NBA champion'],
  ['bosh', 'Chris Bosh', 'TOR', '2009-10', 'F', 'PF', 4, [2003, 1, 4], 24.0, 10.8, 2.4, 51.8, 36.4, 79.7, [1, 30, 38, 31], true],
  ['yao', 'Yao Ming', 'HOU', '2008-09', 'C', 'C', 11, [2002, 1, 1], 19.7, 9.9, 1.8, 54.8, 0, 86.6, [0, 25, 48, 27], true],
  // ── Legends ──
  ['jordan', 'Michael Jordan', 'CHI', '1990-91', 'G', 'SG', 23, [1984, 1, 3], 31.5, 6.0, 5.5, 53.9, 31.2, 85.1, [4, 40, 34, 22], true, 'MVP · Finals MVP · Scoring title'],
  ['jordan', 'Michael Jordan', 'CHI', '1995-96', 'G', 'SG', 23, [1984, 1, 3], 30.4, 6.6, 4.3, 49.5, 42.7, 83.4, [14, 44, 22, 20], true, 'MVP · 72-10 season'],
  ['olajuwon', 'Hakeem Olajuwon', 'HOU', '1993-94', 'C', 'C', 34, [1984, 1, 1], 27.3, 11.9, 3.6, 52.8, 42.1, 71.6, [1, 45, 35, 19], true, 'MVP · DPOY · Finals MVP'],
  ['malone', 'Karl Malone', 'UTA', '1996-97', 'F', 'PF', 32, [1985, 1, 13], 27.4, 9.9, 4.5, 55.0, 0, 75.5, [0, 40, 36, 24], true, 'MVP'],
  ['barkley', 'Charles Barkley', 'PHX', '1992-93', 'F', 'PF', 34, [1984, 1, 5], 25.6, 12.2, 5.1, 52.0, 30.5, 76.5, [11, 22, 44, 23], true, 'MVP'],
  ['pippen', 'Scottie Pippen', 'CHI', '1993-94', 'F', 'SF', 33, [1987, 1, 5], 22.0, 8.7, 5.6, 49.1, 32.0, 66.0, [12, 30, 42, 16], true, 'All-Star Game MVP'],
  ['ewing', 'Patrick Ewing', 'NYK', '1989-90', 'C', 'C', 33, [1985, 1, 1], 28.6, 10.9, 2.2, 55.1, 0, 77.5, [0, 40, 37, 23], true],
  ['bird', 'Larry Bird', 'BOS', '1985-86', 'F', 'SF', 33, [1978, 1, 6], 25.8, 9.8, 6.8, 49.6, 42.3, 89.6, [12, 40, 29, 19], true, 'MVP · Finals MVP'],
  ['magic', 'Magic Johnson', 'LAL', '1986-87', 'G', 'PG', 32, [1979, 1, 1], 23.9, 6.3, 12.2, 52.2, 20.5, 84.8, [1, 22, 50, 27], true, 'MVP · Finals MVP'],
];

const normalize = (sc: [number, number, number, number]) => {
  const total = sc.reduce((a, b) => a + b, 0) || 1;
  const pct = sc.map((v) => Math.round((v / total) * 1000) / 10);
  // fix rounding so the four shares sum to exactly 100
  const diff = Math.round((100 - pct.reduce((a, b) => a + b, 0)) * 10) / 10;
  const maxIdx = pct.indexOf(Math.max(...pct));
  pct[maxIdx] = Math.round((pct[maxIdx] + diff) * 10) / 10;
  return { threePt: pct[0], midRange: pct[1], paint: pct[2], freeThrow: pct[3] };
};

export const PLAYER_SEASONS: PlayerSeason[] = ROWS.map((r) => {
  const [playerId, name, team, season, position, detailedPos, jersey, [dy, dr, dp], ppg, rpg, apg, fg, tp, ft, sc, allStar, note] = r;
  return {
    id: `${playerId}-${season}`,
    playerId,
    name,
    team,
    season,
    position,
    detailedPos,
    conference: TEAMS[team]?.conference ?? 'East',
    jersey,
    draft: { year: dy, round: dr, pick: dp },
    ppg,
    rpg,
    apg,
    fgPct: fg,
    threePct: tp,
    ftPct: ft,
    scoring: normalize(sc),
    allStar,
    note,
  };
});

export const seasonStartYear = (season: string) => {
  const y = parseInt(season.slice(0, 4), 10);
  return Number.isFinite(y) ? y : 2000;
};

/** Unique guessable players with every season we have for them. */
export interface PlayerEntry {
  playerId: string;
  name: string;
  seasons: PlayerSeason[];
  /** representative season used for guess comparisons (highest PPG) */
  rep: PlayerSeason;
  teams: string[];
}

export const PLAYERS: PlayerEntry[] = (() => {
  const map = new Map<string, PlayerSeason[]>();
  for (const s of PLAYER_SEASONS) {
    const list = map.get(s.playerId) ?? [];
    list.push(s);
    map.set(s.playerId, list);
  }
  return [...map.entries()]
    .map(([playerId, seasons]) => ({
      playerId,
      name: seasons[0].name,
      seasons,
      rep: [...seasons].sort((a, b) => b.ppg - a.ppg)[0],
      teams: [...new Set(seasons.map((s) => s.team))],
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
})();

export const PLAYER_BY_ID = new Map(PLAYERS.map((p) => [p.playerId, p]));

export const seasonById = (id: string) => PLAYER_SEASONS.find((s) => s.id === id);
