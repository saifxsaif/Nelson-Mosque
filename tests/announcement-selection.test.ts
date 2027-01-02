import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultAnnouncementId, resolveSelected } from "../src/lib/announcement-selection.ts";

// Fake announcement summaries. The list arrives newest first, as the query orders it.
type Item = { _id: string; title: string; pinned: boolean | null };

const PLAIN_NEWEST: Item = { _id: "a-new", title: "Newest", pinned: false };
const PLAIN_OLDER: Item = { _id: "a-old", title: "Older", pinned: null };
const PINNED_OLD: Item = { _id: "a-pinned", title: "Pinned but older", pinned: true };
const PINNED_OLDER: Item = { _id: "a-pinned-2", title: "Another pinned", pinned: true };

test("the first pinned announcement is the default selection when one exists", () => {
  assert.equal(defaultAnnouncementId([PLAIN_NEWEST, PINNED_OLD, PINNED_OLDER]), "a-pinned");
});

test("the first item is the default when nothing is pinned", () => {
  assert.equal(defaultAnnouncementId([PLAIN_NEWEST, PLAIN_OLDER]), "a-new");
});

test("a null pinned value is treated as not pinned", () => {
  assert.equal(defaultAnnouncementId([PLAIN_OLDER, PLAIN_NEWEST]), "a-old");
});

test("no announcements gives no default and no panel selection", () => {
  assert.equal(defaultAnnouncementId([]), null);
  assert.equal(resolveSelected([], "anything"), null);
});

test("an explicit selection is honoured when the item still exists", () => {
  const selected = resolveSelected([PLAIN_NEWEST, PINNED_OLD], "a-new");
  assert.equal(selected?._id, "a-new");
});

test("a selection that no longer exists falls back to the default, so the panel is never empty", () => {
  const selected = resolveSelected([PLAIN_NEWEST, PINNED_OLD], "removed-id");
  assert.equal(selected?._id, "a-pinned");
});

test("with no selection, the panel shows the default pinned item", () => {
  assert.equal(resolveSelected([PLAIN_NEWEST, PINNED_OLD], null)?._id, "a-pinned");
});

test("with a single item, that item is always selected", () => {
  assert.equal(resolveSelected([PLAIN_OLDER], null)?._id, "a-old");
  assert.equal(resolveSelected([PLAIN_OLDER], "other")?._id, "a-old");
});

test("a long list still resolves the default in one pass", () => {
  const many = Array.from({ length: 200 }, (_, i) => ({ _id: `n${i}`, title: `n${i}`, pinned: i === 150 }));
  assert.equal(defaultAnnouncementId(many), "n150");
});
