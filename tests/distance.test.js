import assert from "node:assert/strict";
import test from "node:test";
import { courses } from "../courses.js";
import { distanceInYards } from "../distance.js";

test("each bundled course has one valid green target for every hole", () => {
  assert.equal(courses.length, 2);

  for (const course of courses) {
    const bounds = course.id === "nippo-lake"
      ? { minLatitude: 43.22, maxLatitude: 43.24, minLongitude: -71.09, maxLongitude: -71.06 }
      : { minLatitude: 43.25, maxLatitude: 43.28, minLongitude: -70.99, maxLongitude: -70.95 };
    assert.equal(course.holes.length, 18, `${course.name} should have 18 hole targets`);
    assert.deepEqual(
      course.holes.map((hole) => hole.number),
      Array.from({ length: 18 }, (_, index) => index + 1)
    );

    for (const hole of course.holes) {
      assert.ok(Number.isFinite(hole.latitude));
      assert.ok(Number.isFinite(hole.longitude));
      assert.ok(hole.latitude > bounds.minLatitude && hole.latitude < bounds.maxLatitude);
      assert.ok(hole.longitude > bounds.minLongitude && hole.longitude < bounds.maxLongitude);
    }
  }
});

test("distance to the same coordinate is zero", () => {
  const point = { latitude: 43.2, longitude: -71.1 };
  assert.equal(distanceInYards(point, point), 0);
});

test("converts a short geodesic distance to yards", () => {
  const yards = distanceInYards(
    { latitude: 0, longitude: 0 },
    { latitude: 0, longitude: 0.001 }
  );

  assert.ok(Math.abs(yards - 121.6) < 0.1);
});
