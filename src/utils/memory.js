export function shuffle(list, random = Math.random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Two shuffled copies of `pairs` items; items sharing an icon would look identical, so only one is used
export function createDeck(items, pairs, random = Math.random) {
  const distinct = [...new Map(items.map(item => [item.icon, item])).values()];
  const chosen = shuffle(distinct, random).slice(0, pairs);
  return shuffle([...chosen, ...chosen], random).map((item, id) => ({ ...item, id }));
}
