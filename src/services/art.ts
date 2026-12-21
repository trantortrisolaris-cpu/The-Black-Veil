/**
 * Ilustraciones incluidas en la app.
 *
 * Basta con dejar un archivo en src/assets/art/<carpeta>/<id>.webp (o .png,
 * .jpg, .avif) para que aparezca en su sitio: el empaquetador las descubre
 * solas. Si falta una ilustración, la app sigue funcionando sin ella.
 * La lista completa de huecos y sus encargos está en docs/ART_LIST.md.
 */
const files = import.meta.glob('../assets/art/**/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const byId = new Map<string, string>(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\/assets\/art\//, '').replace(/\.[a-z]+$/i, ''), url]),
);

/** URL de la ilustración «carpeta/id», si existe. */
export function artUrl(id: string): string | undefined {
  return byId.get(id);
}

export function availableArt(): string[] {
  return [...byId.keys()];
}
