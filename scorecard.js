export function createScorecard() {
  return {
    playerCount: 1,
    playerNames: Array.from({ length: 4 }, (_, index) => `Player ${index + 1}`),
    scores: Array.from({ length: 18 }, () => Array(4).fill(""))
  };
}

export function isValidHoleNumber(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 18;
}

export function isValidStrokeCount(value) {
  const number = Number(value);
  return value === "" || (/^\d+$/.test(value) && Number.isSafeInteger(number) && number > 0);
}

export function parseScorecard(serialized) {
  if (serialized === null) {
    return createScorecard();
  }

  const saved = JSON.parse(serialized);
  if (
    !saved ||
    !Number.isInteger(saved.playerCount) ||
    saved.playerCount < 1 ||
    saved.playerCount > 4 ||
    !Array.isArray(saved.playerNames) ||
    saved.playerNames.length !== 4 ||
    !saved.playerNames.every((name) => typeof name === "string") ||
    !Array.isArray(saved.scores) ||
    saved.scores.length !== 18 ||
    !saved.scores.every((hole) =>
      Array.isArray(hole) &&
      hole.length === 4 &&
      hole.every((score) => typeof score === "string" && isValidStrokeCount(score))
    )
  ) {
    throw new Error("Saved scorecard data has an invalid format.");
  }

  return {
    playerCount: saved.playerCount,
    playerNames: saved.playerNames,
    scores: saved.scores
  };
}

export function calculateTotals(scorecard) {
  return Array.from({ length: scorecard.playerCount }, (_, playerIndex) => {
    const scores = scorecard.scores
      .map((hole) => hole[playerIndex])
      .filter((score) => score !== "");

    return {
      strokes: scores.reduce((total, score) => total + Number(score), 0),
      holesPlayed: scores.length
    };
  });
}
