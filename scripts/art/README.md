# Estudio de ilustración

Escenas 3D modeladas por código (Blender como módulo de Python) y acabado pictórico. Es material de producción: la app solo usa los `.webp` de `src/assets/art/`.

- `lib.py` materiales, primitivas y render; `office.py` el despacho; `people.py` rostros, pelo y ropa; `figuras.py` cuerpo entero.
- `cast.py <personaje>` retratos; `escenas2.py <escena>` calle, rellano, inspector y fotografía; `escenas3.py <escena>` despacho, portada y documentos; `pano.py` panorámica y posición de los elementos.
- `pics.py` calle tras la ventana; `post.py` acabado (pinceladas, niebla, halo, grano).
- `exportar.py` convierte los renders en las ilustraciones finales.

Requisitos: Python 3.13, `pip install bpy numpy scipy opencv-python-headless OpenEXR fonttools brotli`, y los datos CC0 de [MPFB](https://github.com/makehumancommunity/mpfb2) (ajusta `MH` en `people.py`). Las tipografías se convierten a TTF en `fonts/` desde `node_modules/@fontsource`. Los renders se guardan en `out/`.
