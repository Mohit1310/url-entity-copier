const RESERVED_SEGMENTS = new Set([
  "projects",
  "project",
  "tasks",
  "task",
  "users",
  "user",
  "teams",
  "team",
  "organizations",
  "organization",
  "settings",
  "dashboard",
  "admin",
  "edit",
  "new",
  "create",
  "update",
  "view",
  "details",
  "list",
  "search",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NUMERIC_REGEX = /^\d+$/;

const TICKET_REGEX = /^[A-Z]+-\d+$/;

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

export function extractCandidates(urlString) {
  const url = new URL(urlString);

  const candidates = [];

  const segments = url.pathname
    .split("/")
    .filter(Boolean)
    .filter((s) => !RESERVED_SEGMENTS.has(s.toLowerCase()));

  segments.forEach((segment, index) => {
    const candidate = classify(
      segment,
      "path",
      index,
      segments.length
    );

    if (candidate) {
      candidates.push(candidate);
    }
  });

  url.searchParams.forEach((value, key) => {
    const candidate = classify(
      value,
      `query:${key}`,
      999,
      999,
      key
    );

    if (candidate) {
      candidates.push(candidate);
    }
  });

  return rankCandidates(candidates);
}

function classify(
  value,
  source,
  position,
  totalSegments,
  queryKey = ""
) {
  let type = null;
  let score = 0;

  if (UUID_REGEX.test(value)) {
    type = "uuid";
    score += 100;
  } else if (TICKET_REGEX.test(value)) {
    type = "ticket";
    score += 90;
  } else if (SLUG_REGEX.test(value)) {
    type = "slug";
    score += 80;
  } else if (NUMERIC_REGEX.test(value)) {
    type = "id";
    score += 70;
  } else {
    return null;
  }

  if (position === totalSegments - 1) {
    score += 20;
  }

  if (position === totalSegments - 2) {
    score += 10;
  }

  const importantKeys = [
    "id",
    "slug",
    "ticket",
    "key",
    "ref"
  ];

  if (
    queryKey &&
    importantKeys.includes(queryKey.toLowerCase())
  ) {
    score += 40;
  }

  if (value.includes("-")) {
    score += 10;
  }

  if (value.length > 8) {
    score += 10;
  }

  return {
    value,
    type,
    score,
    source
  };
}

function rankCandidates(candidates) {
  return candidates.sort((a, b) => b.score - a.score);
}