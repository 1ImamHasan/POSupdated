/**
 * Escapes special regex characters so user-supplied search input can be
 * safely used inside a MongoDB $regex match without being interpreted as
 * regex syntax (e.g. a search for "a.b" should match literally, not
 * "a" + any-character + "b").
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { escapeRegex };
