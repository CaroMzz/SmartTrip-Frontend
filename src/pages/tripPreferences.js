export const defaultPriorities = {
  ahorro: 30,
  distancia: 10,
  atractivos: 30,
  alojamiento: 10,
  tren: 10,
  panoramicas: 10,
};

const priorityKeys = Object.keys(defaultPriorities);

export function normalizePriorities(preferences, applicableKeys = priorityKeys) {
  const source = preferences?.prioridades || preferences || {};
  const keys = priorityKeys.filter((key) => applicableKeys.includes(key));
  const values = Object.fromEntries(priorityKeys.map((key) => [key, 0]));
  if (!keys.length) return values;

  const hasSavedValues = keys.some((key) => source[key] !== undefined);
  const sourceValues = hasSavedValues ? source : defaultPriorities;
  keys.forEach((key) => {
    values[key] = Math.max(0, Number(sourceValues[key]) || 0);
  });

  let total = keys.reduce((sum, key) => sum + values[key], 0);
  if (total === 0) {
    keys.forEach((key) => {
      values[key] = defaultPriorities[key] ?? 1;
    });
    total = keys.reduce((sum, key) => sum + values[key], 0);
  }
  if (total === 100) return values;

  const scaled = keys.map((key) => {
    const exact = values[key] / total * 100;
    return { key, value: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let remainder = 100 - scaled.reduce((sum, item) => sum + item.value, 0);
  [...scaled]
    .sort((left, right) => right.remainder - left.remainder)
    .slice(0, remainder)
    .forEach((item) => { item.value += 1; });
  return {
    ...values,
    ...Object.fromEntries(scaled.map(({ key, value }) => [key, value])),
  };
}

export function rebalancePriorities(previous, key, value, applicableKeys = priorityKeys) {
  const keys = priorityKeys.filter((priority) => applicableKeys.includes(priority));
  if (!keys.includes(key)) return previous;

  const next = Object.fromEntries(
    priorityKeys.map((priority) => [priority, keys.includes(priority) ? Number(previous[priority] || 0) : 0])
  );
  if (keys.length === 1) {
    next[key] = 100;
    return next;
  }
  next[key] = value;
  const remainingKeys = keys.filter((priority) => priority !== key);
  const oldTotal = remainingKeys.reduce((total, priority) => total + Number(previous[priority] || 0), 0);
  const targetTotal = 100 - value;
  let assigned = 0;

  remainingKeys.forEach((priority, index) => {
    const weight = oldTotal
      ? Number(previous[priority] || 0) / oldTotal
      : 1 / remainingKeys.length;
    const part = index === remainingKeys.length - 1
      ? targetTotal - assigned
      : Math.floor(targetTotal * weight);
    next[priority] = part;
    assigned += part;
  });
  return next;
}
