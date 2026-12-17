import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateTotals,
  createScorecard,
  isValidHoleNumber,
  isValidStrokeCount,
  parseScorecard
} from "../scorecard.js";

test("accepts only hole numbers from 1 through 18", () => {
  assert.equal(isValidHoleNumber("1"), true);
  assert.equal(isValidHoleNumber("18"), true);
  assert.equal(isValidHoleNumber(""), false);
  assert.equal(isValidHoleNumber("0"), false);
  assert.equal(isValidHoleNumber("19"), false);
  assert.equal(isValidHoleNumber("2.5"), false);
});

test("accepts blank or positive whole-number strokes", () => {
  assert.equal(isValidStrokeCount(""), true);
  assert.equal(isValidStrokeCount("4"), true);
  assert.equal(isValidStrokeCount("0"), false);
  assert.equal(isValidStrokeCount("-1"), false);
  assert.equal(isValidStrokeCount("4.5"), false);
});

test("totals strokes and played holes independently for up to four players", () => {
  const scorecard = createScorecard();
  scorecard.playerCount = 4;
  scorecard.scores[0] = ["4", "5", "", "7"];
  scorecard.scores[1] = ["", "4", "6", ""];

  assert.deepEqual(calculateTotals(scorecard), [
    { strokes: 4, holesPlayed: 1 },
    { strokes: 9, holesPlayed: 2 },
    { strokes: 6, holesPlayed: 1 },
    { strokes: 7, holesPlayed: 1 }
  ]);
});

test("loads a valid saved scorecard and rejects malformed data", () => {
  const scorecard = createScorecard();
  scorecard.playerCount = 2;
  scorecard.scores[0] = ["4", "5", "", ""];

  assert.deepEqual(parseScorecard(JSON.stringify(scorecard)), scorecard);
  assert.throws(() => parseScorecard("{not json"));
  assert.throws(() => parseScorecard(JSON.stringify({ playerCount: 8 })));
});
