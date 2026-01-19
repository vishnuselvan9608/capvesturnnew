// src/api/watchlist.ts
export const addToWatchlist = async (userId: string, symbol: string) => {
  const res = await fetch(`/api/watchlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, symbol }),
  });

  if (!res.ok) throw new Error("Failed to add to watchlist");
};
