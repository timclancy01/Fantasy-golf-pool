const BASE_URL = "https://api.sportsdata.io/golf/v2/json";

async function fetchSportsData<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Ocp-Apim-Subscription-Key": process.env.SPORTSDATA_API_KEY!,
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`SportsData API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export interface SDTournament {
  TournamentID: number;
  Name: string;
  StartDate: string;
  EndDate: string;
  Venue: string;
  Location: string;
  Par: number;
  Yards: number;
  IsInProgress: boolean;
  IsOver: boolean;
  Canceled: boolean;
}

export interface SDPlayer {
  PlayerID: number;
  FirstName: string;
  LastName: string;
  Country: string;
  BirthDate: string;
  Weight: number;
  PgaDebut: number;
  College: string;
}

export interface SDLeaderboardPlayer {
  PlayerID: number;
  PlayerTournamentID: number;
  FirstName: string;
  LastName: string;
  Country: string;
  TotalScore: number;
  TotalStrokes: number;
  TotalThrough: number;
  Rounds: SDRound[];
  Rank: number;
  IsWithdrawn: boolean;
  MadeCut: number; // 1 = made cut, 0 = missed
}

export interface SDRound {
  Number: number;
  Day: string;
  Par: number;
  Score: number;
  BogeyFree: boolean;
  Holes: SDHole[];
  TeeTime: string;
}

export interface SDHole {
  Number: number;
  Par: number;
  Score: number;
  ToPar: number;
  IsPar: boolean;
  IsBirdie: boolean;
  IsBogey: boolean;
  IsDoubleBogey: boolean;
  IsTripleBogeyOrWorse: boolean;
  IsEagleOrBetter: boolean;
}

export interface SDLeaderboard {
  Tournament: SDTournament;
  Players: SDLeaderboardPlayer[];
}

export async function getTournaments(season: number): Promise<SDTournament[]> {
  return fetchSportsData(`/Tournaments/${season}`);
}

export async function getLeaderboard(tournamentId: number): Promise<SDLeaderboard> {
  return fetchSportsData(`/Leaderboard/${tournamentId}`);
}

export async function getPlayers(): Promise<SDPlayer[]> {
  return fetchSportsData("/Players");
}

export async function getCurrentSeason(): Promise<{ Season: number }> {
  return fetchSportsData("/CurrentSeason");
}
