// The colour part of the Reope Design Manual's tokens.json: the shared brand primitives, one light theme.
export function designManual({ tokens }) {
  const brand = tokens.filter((t) => t.layer === 'primitive' && t.name.startsWith('brand-'));
  return {
    color: {
      themes: [{ id: 'light', name: 'Light' }],
      tokens: brand.map((t) => ({ name: t.name.slice('brand-'.length), value: { light: t.value }, usage: t.usage })),
    },
  };
}
