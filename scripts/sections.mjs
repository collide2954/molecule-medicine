const stderr = (message) => process.stderr.write(`${message}\n`);
const warn = (message) => (process.env.GITHUB_ACTIONS ? process.stdout.write(`::warning::${message}\n`) : stderr(message));

export const pickSections = (sections, names) => {
  const unknown = names.filter((name) => !Object.hasOwn(sections, name));
  if (unknown.length) throw new Error(`Unknown section: ${unknown.join(', ')}. The sections are ${Object.keys(sections).join(', ')}.`);
  return names;
};

export const runSections = async (sections, {
  now = new Date(), previous = {}, only = [], log = stderr, alert = warn,
} = {}) => {
  const stamp = now.toISOString();
  const out = { generated: stamp, asOf: {}, failed: [] };
  const keep = (key) => {
    out[key] = previous[key];
    out.asOf[key] = previous.asOf?.[key] ?? previous.generated;
  };
  for (const [key, build] of Object.entries(sections)) {
    if (only.length && !only.includes(key)) {
      if (key in previous) keep(key);
      continue;
    }
    log(key);
    try {
      out[key] = await build();
      out.asOf[key] = stamp;
    } catch (error) {
      if (!(key in previous)) throw new Error(`${key}: ${error.message}`, { cause: error });
      keep(key);
      out.failed.push({ section: key, error: error.message });
      alert(`${key} failed and keeps its values from ${out.asOf[key]}. ${error.message}`);
    }
  }
  return out;
};

const entry = ([key, value]) => {
  if (Array.isArray(value) && value.length) return `${JSON.stringify(key)}: [\n${value.map((v) => JSON.stringify(v)).join(',\n')}\n]`;
  return `${JSON.stringify(key)}: ${JSON.stringify(value)}`;
};

export const toModule = (value) => `export default {\n${Object.entries(value).map(entry).join(',\n')}\n};\n`;

export const diffCounts = (before, after) => {
  if (!before) return [];
  return Object.keys(after)
    .filter((key) => typeof before[key] === 'number' && before[key] !== after[key])
    .map((key) => ({ key, before: before[key], after: after[key], delta: after[key] - before[key] }))
    .sort((a, b) => Math.abs(b.delta / b.before) - Math.abs(a.delta / a.before));
};
