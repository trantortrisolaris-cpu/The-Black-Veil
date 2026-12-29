# Estudio de ilustración

Escenas 3D modeladas por código (Blender como módulo de Python) y acabado pictórico. Es material de producción: la app solo usa los `.webp` de `src/assets/art/`.

- `lib.py` materiales, primitivas y render; `office.py` el despacho; `people.py` rostros, pelo y ropa; `figuras.py` cuerpo entero.
- `cast.py <personaje>` retratos; `escenas2.py <escena>` calle, rellano, inspector y fotografía; `escenas3.py <escena>` despacho, portada y documentos; `pano.py` panorámica y posición de los elementos.
- `pics.py` calle tras la ventana; `post.py` acabado (pinceladas, niebla, halo, grano).
- `exportar.py` convierte los renders en las ilustraciones finales.

Campaña (Actos II–V):

- `props.py` mobiliario y objetos; `decorado.py` montajes por coordenadas del plano (en %): el mismo decorado da el plano cenital, los momentos y los objetos.
- `cast2.py` retratos nuevos; `retratos.py` rostros de los cuadros del club (antes de `acto2.py`).
- `acto2.py` … `acto5.py <escena> [% de tamaño] [muestras] [tomas…]`: por ejemplo, `python acto3.py tren_nocturno 52 10 tunel`. Con `34 7` salen borradores rápidos. Una toma con `.exr` ya hecho no se repite. En `acto5.py`, `pared` va después de `huesped_dieciocho`.
- `prensa.py prensa 100 32` los periódicos de cada mañana (`documentos/doc_prensa_*`).
- `borrado.py` pinta la tinta corrida de `tras_borrado` (470 470 65 .55) después del acabado.
- `acabado.py <destino> <tomas…>` expone y acaba; `huecos.json` dice qué toma va a qué hueco y `niebla.json`, cuánta niebla lleva cada exterior. `poner.sh <destino>` acaba todo lo que falte; `hoja.py` monta hojas de contacto para revisar.

Requisitos: Python 3.13, `pip install bpy numpy scipy opencv-python-headless OpenEXR fonttools brotli`, y los datos CC0 de [MPFB](https://github.com/makehumancommunity/mpfb2) (ajusta `MH` en `people.py`). Las tipografías se convierten a TTF en `fonts/` desde `node_modules/@fontsource`. Los renders se guardan en `out/`.
