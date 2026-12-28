# Plan de la campaña — Actos II a V

> ⚠ Spoilers de toda la campaña. Es la referencia para ilustración, voz y contenido. Ids y coordenadas son estables: si algo cambia, se cambia aquí en el mismo commit.

Coordenadas en % sobre un plano cenital 4:3 (1600 × 1200). `x, y` = centro; `rx, ry` = radios de la zona iluminada. El origen está arriba a la izquierda.

## 1. Lo que pasó de verdad

1. **La habitación 17** no tiene edificio. Está *donde dos personas la recuerdan igual*: en el hotel Meridian, en un pabellón de Hampstead, en el segundo piso de Ashcombe Hollow. Mismo mobiliario siempre.
2. **Retiene a quien fuera se recuerda mal.** Papeles idénticos (la misma fecha de nacimiento, la misma firma, la misma hora) sujetan a la gente dentro; un recuerdo propio y verdadero la suelta.
3. **Cada salida se paga**: entra otro huésped o se deja un recuerdo. La noche de 1880 en que entró Daniel Shaw salió Miles Hargreaves, sin memoria.
4. **La fotografía de 1854 está sin acabar.** La placa nunca se fijó y nadie se puso bajo el paño de la cámara. El huésped dieciocho es quien mira desde debajo del **velo negro**. Con dieciocho, la puerta ya no se cierra nunca.

**El crimen que se disfrazó de misterio.** Las tres desapariciones de 1891 (Agnes Pell, Henrietta Vance, Samuel Oake) no tienen nada de sobrenatural: el Dr. Silas Crowe los encerró en su sanatorio con nombres falsos y falsificó certificados copiando el patrón de los auténticos, porque nadie investiga un expediente de «Casos Especiales». Lady Margaret Ashcombe paga las facturas desde la Sociedad de San Bartolomé. Tres figuras de la fotografía llevan por eso un nombre equivocado: son tres criados de quienes el acta de 1854 solo dice «y servicio».

**Lo banal que no tiene explicación.** La taza de té del despacho de Wren sigue caliente. Siempre. Nadie la sirvió y nadie lo explicará.

**Quién preparó el despacho del Acto I.** Los propios investigadores. Al final del Acto IV la habitación se abre en Hatton Row veinte minutos antes de su llegada: ellos paran el reloj, dejan la nota y echan la llave por dentro. La letra es la de `noteAuthor`. La nota se escribe con la tinta parda de la habitación (de 1854) en papel de Hollis & Sons (de 1891).

**Qué quiere Wren.** Salió en 1854 y desde entonces no envejece. Conserva un calco de la letra de la nota y lleva 37 años reuniendo firmas para encontrar a su autor. Cree que con el dieciocho bajo el velo quedarán libres los otros diecisiete. Se equivoca, y se le puede demostrar.

## 2. Mapa de la campaña

```mermaid
flowchart TD
  A1[Acto I · despacho_wren] --> C[casos_especiales]
  A1 --> S[sanatorio_larkfield]
  A1 --> B[san_bartolome]
  C <--> S
  S <--> B
  C <--> B
  C & S & B -->|vistos los tres| J[caseta_bell]
  J --> T[Acto III · tren_nocturno] --> H[ashcombe_hollow]
  H --> R[Acto IV · habitacion_17] --> V[despacho_vispera]
  V --> D[Acto V · huesped_dieciocho] -->|votación| E[tren_de_vuelta] --> F{seis desenlaces}
```

| Acto | Id | Título | Escenas |
|---|---|---|---|
| II | `acto2` | Los ausentes | `casos_especiales`, `sanatorio_larkfield`, `san_bartolome` (orden libre), `caseta_bell` |
| III | `acto3` | La casa que no está | `tren_nocturno`, `ashcombe_hollow` |
| IV | `acto4` | La habitación 17 | `habitacion_17`, `despacho_vispera` |
| V | `acto5` | El huésped número dieciocho | `huesped_dieciocho`, `tren_de_vuelta` |

### Portadas de acto (`actos/<id>`, 4:3)

- `actos/acto2`: escritorio de noche con tres sobres iguales y tres retratos sin rostro; Londres con niebla en la ventana.
- `actos/acto3`: andén de Charing Cross vacío, un solo tren antiguo con las luces encendidas, vapor.
- `actos/acto4`: una puerta con un 17 entreabierta en mitad de un pasillo; dentro, luz sepia.
- `actos/acto5`: césped nocturno con escarcha; una cámara de fuelle sobre trípode sin paño ante la fachada de una casa.

## 3. Acto II

### `casos_especiales` — El sótano del Yard
Edificio viejo de Scotland Yard, medio vacío desde la mudanza de 1890. Un sargento a punto de jubilarse guarda los expedientes que nadie quiere. **Sinopsis:** los certificados de los desaparecidos son idénticos, pero hay dos clases de idénticos: los antiguos y los falsificados este año. Alguien ordena quemarlo todo a mediodía. Hargreaves espera a oscuras para contar lo que no recuerda.

**Plano:** sótano rectangular de ladrillo. Escalera de caracol de hierro abajo a la izquierda; mostrador de roble que corta el paso; tres filas de estanterías arriba; jaula de rejilla con pruebas arriba a la derecha; mesa larga de lectura con lámpara verde abajo; caldera de carbón en la esquina inferior derecha.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `escalera_yard` (inicio) | La escalera | 12 | 78 | 9 | 16 |
| `mostrador` | El mostrador | 33 | 66 | 11 | 15 |
| `estanterias` | Las estanterías | 38 | 24 | 26 | 18 |
| `jaula` | La jaula de pruebas | 82 | 26 | 13 | 20 |
| `mesa_lectura` | La mesa de lectura | 58 | 74 | 13 | 15 |
| `caldera` | La caldera | 86 | 76 | 10 | 17 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `sargento_tibbs` | mostrador | 33, 62 | Sargento gordo y canoso con manguitos, taza de hojalata y galletas |
| `libro_consultas` | mostrador | 38, 72 | Libro de registro abierto con columnas de firmas |
| `expedientes_ausentes` | estanterias | 24, 20 | Siete carpetas grises con la misma etiqueta |
| `expediente_thorne` | estanterias | 38, 28 | Carpeta de 1862 con un guante de mujer prendido |
| `certificado_marlowe` | estanterias | 53, 22 | Certificado de defunción de 1879 |
| `taza_precintada` | jaula | 79, 20 | La taza blanca del Acto I, con precinto de lacre, humeando |
| `caja_meridian` | jaula | 86, 34 | Caja de cartón con planos y un llavero de hotel |
| `recortes_prensa` | mesa_lectura | 58, 72 | Recortes de periódico pegados en un álbum |
| `boca_caldera` | caldera | 86, 72 | Puerta de caldera abierta, papel a medio quemar |

| Momento | Imagen |
|---|---|
| `puerta_yard` | Portillo trasero de ladrillo, escalera que baja, un farol azul de policía |
| `archivo_yard` | Pasillo de estanterías que se pierde en lo oscuro, un quinqué |
| `orden_superior` | Dos agentes con carretilla y una orden sellada |
| `tras_orden` | Huecos en las estanterías, polvo en el aire, huellas de rueda |
| `hargreaves_espera` | Hargreaves sentado a oscuras, sombrero en las rodillas, la lámpara verde apagada |
| `fuera_yard` | Portillo cerrado, lluvia fina, el Támesis detrás |

### `sanatorio_larkfield` — El sanatorio de Larkfield
Hampstead. Casa grande y limpia, jardín cuidado, demasiado silencio. **Sinopsis:** un paciente dibuja con exactitud una habitación en la que no ha estado. No es un paciente: es Samuel Oake, desaparecido en octubre. Crowe da dos tomas de adormidera y plata a dos personas para que recuerden la misma puerta. Los enfermos ayudan; lo siniestro es la casa.

**Plano:** casa en forma de L con jardín a la izquierda. Recepción abajo en el centro; sala de día encima, con ventanal; despacho de Crowe en el centro derecha; lavandería abajo a la derecha; pabellón cerrado arriba a la derecha, con cuatro camas.

| Zona | Etiqueta | x | y | rx | ry | Abre |
|---|---|---|---|---|---|---|
| `recepcion` (inicio) | La recepción | 42 | 80 | 12 | 14 | |
| `jardin_larkfield` | El jardín | 13 | 60 | 10 | 28 | |
| `sala_dia` | La sala de día | 40 | 38 | 14 | 20 | |
| `consulta_crowe` | La consulta del Dr. Crowe | 70 | 46 | 12 | 14 | |
| `lavanderia` | La lavandería | 76 | 82 | 13 | 13 | |
| `pabellon` | El pabellón cerrado | 78 | 15 | 17 | 12 | al abrir la puerta, subir por el montaplatos o cuando toca la campana |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `enfermera_quill` | recepcion | 42, 76 | Enfermera alta, cincuentona, cofia y manojo de llaves |
| `libro_ingresos` | recepcion | 48, 85 | Libro grueso de ingresos junto a un timbre |
| `senor_fenn` | jardin_larkfield | 13, 50 | Anciano elegante con tijeras de podar ante rosales pelados |
| `samuel_oake` | sala_dia | 36, 34 | Joven delgado dibujando junto al ventanal |
| `dibujos_pared` | sala_dia | 45, 44 | Pared con veinte dibujos de la misma habitación |
| `puerta_pabellon` | sala_dia | 50, 26 | Puerta forrada de cuero, con mirilla |
| `gabinete_crowe` | consulta_crowe | 67, 42 | Vitrina con frascos ámbar y placas de cristal |
| `archivador_crowe` | consulta_crowe | 75, 51 | Archivador con impresos en blanco |
| `cesto_ropa` | lavanderia | 72, 80 | Cesto de ropa con etiquetas cosidas |
| `montaplatos` | lavanderia | 84, 85 | Hueco de montaplatos con cuerda |
| `camas_pabellon` | pabellon | 78, 14 | Cuatro camas de hierro, dos ocupadas |

| Momento | Imagen |
|---|---|
| `verja_larkfield` | Verja blanca, camino de grava, casa clara entre niebla |
| `larkfield` | Recepción impecable, flores de invernadero, un reloj sin agujas |
| `crowe_recibe` | Crowe sirviendo una taza en su consulta, manos con manchas negras |
| `tras_crowe` | Pasillo blanco, una puerta que se cierra |
| `campana_dosis` | Bandeja con vasitos, enfermera ante la puerta forrada |
| `tras_campana` | Puerta forrada entreabierta, luz de gas azulada |
| `decision_larkfield` | Dos mujeres en camisón y abrigo prestado, un joven con cuadernos |
| `fuera_larkfield` | El páramo de Hampstead con Londres al fondo |

### `san_bartolome` — La Sociedad de San Bartolomé
St James's. Un club que no lo parece. **Sinopsis:** el acta de 1854 cuenta que la fotografía quedó sin acabar; el libro de cuentas, quién paga Larkfield. Esta noche brindan por los ausentes con dieciocho copas. Lady Margaret recibe, y miente con elegancia.

**Plano:** planta noble de casa señorial. Vestíbulo abajo en el centro con escalera; salón de retratos a la izquierda; biblioteca arriba a la izquierda; sala de actas arriba en el centro; gabinete de vitrinas arriba a la derecha; salón verde abajo a la derecha.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `vestibulo_club` (inicio) | El vestíbulo | 47 | 82 | 12 | 13 |
| `salon_retratos` | El salón de retratos | 17 | 70 | 14 | 20 |
| `biblioteca_club` | La biblioteca | 18 | 24 | 15 | 18 |
| `sala_actas` | La sala de actas | 48 | 26 | 12 | 18 |
| `vitrinas` | El gabinete de vitrinas | 80 | 24 | 15 | 18 |
| `salon_verde` | El salón verde | 79 | 72 | 16 | 20 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `mr_pym` | vestibulo_club | 47, 78 | Mayordomo diminuto y miope con bandeja de plata |
| `retratos_socios` | salon_retratos | 13, 64 | Hilera de retratos, uno con marinero de barba roja |
| `mesa_copas` | salon_retratos | 21, 78 | Mesa con dieciocho copas, una boca abajo |
| `fichero_manuscritos` | biblioteca_club | 18, 21 | Mueble fichero de cajones pequeños |
| `libro_actas` | sala_actas | 45, 21 | Libro enorme encuadernado en verde, broche de latón |
| `libro_cuentas` | sala_actas | 53, 33 | Libro de cuentas con regla y lacre |
| `vitrina_fotografo` | vitrinas | 80, 21 | Vitrina con objetivo de latón y silueta vacía de una tela |
| `telefono_club` | salon_verde | 87, 64 | Teléfono de mesa, el primero del club |
| `retrato_margaret` | salon_verde | 73, 78 | Retrato de joven de 1854 con velo recogido |

| Momento | Imagen |
|---|---|
| `puerta_st_james` | Puerta negra sin placa, aldaba en forma de mano |
| `club_bartolome` | Vestíbulo de mármol, alfombra que se traga los pasos |
| `brindis_ausentes` | Doce socios viejos de pie con copas ante sillas vacías |
| `tras_brindis` | Salón vacío, velas goteando, la copa del dieciocho llena |
| `margaret_recibe` | Lady Margaret en un sillón verde, seda negra, teléfono a su lado |
| `fuera_club` | Coches de punto bajo farolas, la puerta negra cerrándose |

### `caseta_bell` — La caseta de Jonah Bell
Bermondsey, una vía muerta. **Sinopsis:** Bell es la persona viva de la fotografía. Os ha estado esperando treinta y siete años con un paquete en consigna que dejó uno de vosotros.

**Plano:** caseta de señales de madera. Arriba, consigna (estantes con bultos) y rincón con catre; en medio, palancas a la izquierda y estufa a la derecha; abajo, la vía muerta de lado a lado.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `via_muerta` (inicio) | La vía muerta | 50 | 86 | 40 | 9 |
| `palancas` | Las palancas | 26 | 50 | 18 | 17 |
| `estufa` | La estufa | 63 | 52 | 14 | 16 |
| `consigna` | La consigna | 28 | 16 | 20 | 13 |
| `rincon_bell` | El rincón de Bell | 76 | 18 | 18 | 14 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `via_oxidada` | via_muerta | 64, 86 | Raíles oxidados con un tramo que brilla |
| `jonah_bell` | estufa | 60, 48 | Bell junto a la estufa, manta en las piernas |
| `tetera_bell` | estufa | 68, 58 | Tetera abollada y siete tazas distintas |
| `palanca_17` | palancas | 21, 46 | Hilera de palancas de señal, una con cinta negra |
| `telegrafo_bell` | palancas | 34, 55 | Caja de campanas de bloqueo ferroviario |
| `estantes_consigna` | consigna | 28, 14 | Estantes con maletas, paraguas y una jaula |
| `libro_servicio` | rincon_bell | 70, 16 | Cuaderno de servicio de 1854 |
| `plano_linea` | rincon_bell | 82, 21 | Plano de línea con un ramal borrado |

| Momento | Imagen |
|---|---|
| `llegada_bell` | Caseta de madera con luz entre vías y niebla |
| `dentro_caseta` | Interior cálido, palancas brillantes, siete tazas preparadas |
| `campana_linea` | La caja de campanas sonando sola, Bell de pie |
| `tras_campana_linea` | Raíles temblando, polvo que cae del techo |
| `bell_recuerda` | Bell entregando un paquete atado con bramante |
| `camino_charing` | Farol de Bell en alto, vías que se alejan |

## 4. Acto III

### `tren_nocturno` — El tren de las 23:50
**Sinopsis:** un tren con pasillo lateral (en Inglaterra aún no existen). Viajan Josiah Marlowe, que lleva muerto doce años y lo lleva con humor, y el hombre del bombín de Hatton Row: Gideon Pike, editor, a sueldo de la Sociedad.

**Plano:** vagón cortado visto desde arriba. Salón abierto arriba a la izquierda; compartimento arriba a la derecha; pasillo lateral a lo largo; furgón de equipajes abajo a la izquierda; plataforma trasera en el extremo derecho.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `salon_tren` (inicio) | El coche salón | 28 | 30 | 17 | 19 |
| `compartimento` | El compartimento | 64 | 30 | 15 | 19 |
| `pasillo_tren` | El pasillo | 46 | 62 | 30 | 8 |
| `furgon` | El furgón | 20 | 86 | 17 | 10 |
| `plataforma` | La plataforma trasera | 90 | 46 | 8 | 22 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `mapa_ferroviario` | salon_tren | 20, 20 | Mapa de la línea enmarcado, una estación tapada con pintura |
| `periodico_salon` | salon_tren | 33, 36 | Periódico doblado sobre una mesa |
| `josiah_marlowe` | compartimento | 60, 27 | Caballero de 60 años con traje de 1879 y flor en el ojal |
| `maleta_marlowe` | compartimento | 70, 37 | Maleta con etiquetas de hoteles, una del Meridian |
| `revisor` | pasillo_tren | 30, 62 | Revisor flaco, gorra enorme, silbato |
| `hombre_bombin` | pasillo_tren | 62, 62 | Hombre de espaldas, bombín, puro apagado |
| `ventanilla` | pasillo_tren | 46, 65 | Ventanilla negra con reflejos |
| `equipaje_furgon` | furgon | 15, 85 | Baúles con etiquetas de nombre |
| `cajas_larkfield` | furgon | 26, 88 | Cajas de madera con frascos entre paja |
| `farol_cola` | plataforma | 90, 44 | Farol rojo de cola y vía que se pierde |

| Momento | Imagen |
|---|---|
| `anden_noche` | Andén sin número en Charing Cross, tren negro y verde |
| `en_marcha` | Interior del coche salón, lámparas que oscilan |
| `tunel` | Oscuridad, siluetas sentadas de más |
| `tras_tunel` | Luces de vuelta, asientos vacíos aún hundidos |
| `trato_pike` | Pike con el sombrero en la mano y un sobre |
| `tras_pike` | Pasillo del tren al amanecer que no llega, campo blanco |
| `hollow_halt` | Apeadero de madera con un farol, letrero ilegible, niebla |

### `ashcombe_hollow` — Ashcombe Hollow
**Sinopsis:** la casa demolida en 1860 tiene las chimeneas encendidas. Mrs. Finch ha preparado las habitaciones, con vuestros nombres. Ocho zonas que se van abriendo hasta un pasillo que ningún plano recoge.

**Plano:** casa simétrica. Verja y camino abajo; vestíbulo en el centro; salón de música a la izquierda y biblioteca a la derecha; en la franja media, dormitorios (izquierda), galería (centro) y bajada al sótano (derecha); arriba, de lado a lado, el pasillo que no figura en los planos (dibujarlo más tenue, como si el papel fuera otro).

| Zona | Etiqueta | x | y | rx | ry | Abre |
|---|---|---|---|---|---|---|
| `verja` (inicio) | La verja | 50 | 92 | 16 | 6 | |
| `vestibulo_casa` | El vestíbulo | 50 | 70 | 11 | 13 | al cruzar la verja |
| `salon_musica` | El salón de música | 20 | 72 | 16 | 15 | al cruzar la verja |
| `biblioteca_casa` | La biblioteca | 81 | 72 | 16 | 15 | al cruzar la verja |
| `galeria` | La galería de fotografías | 50 | 42 | 12 | 11 | tras la cena o con cinco acciones |
| `dormitorios` | Los dormitorios | 18 | 38 | 14 | 13 | tras la cena o con cinco acciones |
| `sotano` | El sótano tapiado | 83 | 38 | 13 | 13 | con la llave de Finch o con ocho acciones |
| `pasillo_oculto` | El pasillo que no figura | 50 | 13 | 34 | 10 | cuando aparece |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `buzon_casa` | verja | 59, 92 | Buzón de hierro lleno de cartas |
| `registro_huespedes` | vestibulo_casa | 45, 66 | Libro de huéspedes sobre atril, pluma parda |
| `retratos_cubiertos` | vestibulo_casa | 56, 75 | Retratos bajo sábanas, un marco dorado gemelo |
| `mrs_finch` | vestibulo_casa | 50, 60 | Mrs. Finch con llavero y vela |
| `gramofono` | salon_musica | 14, 66 | Gramófono de bocina sobre velador |
| `piano_casa` | salon_musica | 25, 78 | Piano vertical con partitura manuscrita |
| `libro_procedimiento` | biblioteca_casa | 77, 66 | Manuscrito con un círculo abierto de diecisiete trazos |
| `libro_salarios` | biblioteca_casa | 87, 79 | Libro de salarios del servicio |
| `placa_cristal` | galeria | 46, 39 | Caja negra estanca con placa de cristal |
| `fotos_familia` | galeria | 56, 45 | Pared de fotografías familiares |
| `camas_preparadas` | dormitorios | 18, 36 | Fila de camas hechas con tarjetas de nombre |
| `muro_tapiado` | sotano | 83, 36 | Muro de ladrillo nuevo en sótano viejo |
| `puerta_ausente` | pasillo_oculto | 66, 12 | Empapelado con el rectángulo de una puerta |

| Momento | Imagen |
|---|---|
| `ante_la_verja` | Verja con un ciervo bajo un arco, casa iluminada al fondo |
| `casa_despierta` | Vestíbulo con chimenea encendida y retratos tapados |
| `mesa_dieciocho` | Comedor con dieciocho cubiertos, sopa humeante |
| `tras_cena` | Escalera con lámparas recién encendidas |
| `pasillo_nuevo` | Pasillo larguísimo de papel burdeos donde había pared |
| `la_puerta` | Dos sombras frente a una puerta borrosa, medio verde y medio burdeos |
| `umbral_abierto` | La puerta abierta, un 17, luz sepia |

## 5. Acto IV

### `habitacion_17` — La habitación 17
**Sinopsis:** cama, lavabo, escritorio, ventana, y una cámara que apunta a quien entra. El expediente completo de los diecisiete. Un nombre se borra del mundo delante de vosotros. Wren pone un calco sobre la mesa y dice de quién es la letra.

**Plano:** habitación de hotel algo más grande de lo que debería. Puerta en la pared izquierda; cama arriba a la izquierda; escritorio arriba en el centro; archivador en la pared derecha; cámara sobre trípode en el centro; ventana grande abajo a la derecha; lavabo y espejo abajo a la izquierda.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `umbral` (inicio) | La puerta | 11 | 52 | 8 | 16 |
| `zona_cama` | La cama | 32 | 21 | 14 | 15 |
| `zona_mesa` | El escritorio | 62 | 20 | 13 | 14 |
| `zona_archivador` | El archivador | 88 | 27 | 9 | 21 |
| `zona_camara` | La cámara | 50 | 56 | 13 | 13 |
| `zona_ventana` | La ventana | 84 | 72 | 12 | 18 |
| `zona_lavabo` | El lavabo | 34 | 85 | 16 | 11 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `telefono_317` | umbral | 11, 60 | El teléfono de pared de Hatton Row, con el cable entero |
| `cama_17` | zona_cama | 32, 19 | Cama de latón hecha, con la huella de alguien tumbado |
| `mesa_tinta` | zona_mesa | 57, 16 | Escritorio con tintero de tinta parda y cuartillas |
| `nota_en_blanco` | zona_mesa | 67, 22 | Hoja doblada, abierta, sin nada escrito |
| `expediente_completo` | zona_archivador | 88, 20 | Cajón con diecisiete carpetas y un separador vacío |
| `camara_tripode` | zona_camara | 50, 55 | Cámara de fuelle en trípode, sin paño |
| `ventana_imposible` | zona_ventana | 86, 70 | Ventana con un paisaje distinto en cada hoja |
| `espejo_lavabo` | zona_lavabo | 27, 85 | Lavabo de loza y espejo que refleja la habitación vacía |
| `silas_crowe` | zona_lavabo | 41, 86 | Crowe sentado en el suelo, sin zapatos, escribiéndose en la mano |

| Momento | Imagen |
|---|---|
| `dentro_17` | La habitación entera vista desde la puerta, cámara en el centro |
| `wren_se_vuelve` | Wren sentado al escritorio, girándose con una sonrisa cortés |
| `tras_wren` | Wren de pie junto a la ventana, carpetas abiertas |
| `nombre_borrado` | Certificados con la firma desvaneciéndose |
| `tras_borrado` | Mano con un nombre escrito a tinta, borroso |
| `el_calco` | Papel de calco y nota superpuestos a contraluz |
| `otra_puerta` | La puerta abierta sobre el despacho de Hatton Row |

### `despacho_vispera` — Hatton Row, veinte minutos antes
**Sinopsis:** 17 de noviembre, las nueve y veinte. Wren se cruza con vosotros y entra en la habitación. El despacho queda vacío. Dentro de veinte minutos alguien llamará a esa puerta, y sois vosotros.

**Plano:** es el mismo despacho del Acto I. `tablero/despacho_vispera` puede ser `escenas/plano_despacho` con otra luz; **mismas zonas y mismos pins**. Única novedad: en la pared del archivo hay una puerta con un 17.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `archivo` (inicio) | El archivo | 55 | 24.5 | 25 | 20 |
| `escritorio` | El escritorio | 47 | 50 | 24 | 27 |
| `chimenea` | La chimenea | 57 | 74 | 25 | 19 |
| `ventana` | La ventana | 77 | 50 | 14 | 36 |
| `rellano` | La puerta | 24 | 52.6 | 15 | 38 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `reloj_antes` | archivo | 71.3, 11.5 | El reloj en marcha, las nueve y veinte |
| `nota_antes` | escritorio | 62.8, 52.3 | El hueco del escritorio donde estaba la nota |
| `fotografia_antes` | escritorio | 63.6, 47.3 | La fotografía con dos huecos en la segunda fila |
| `taza_antes` | escritorio | 62.4, 58.3 | La taza, humeando |
| `cajon_antes` | escritorio | 58.2, 50.0 | El cajón abierto con la agenda |
| `chimenea_antes` | chimenea | 63.3, 82.8 | Chimenea fría, libro de registro del Meridian en el suelo |
| `telefono_antes` | chimenea | 46.6, 88.3 | El teléfono con el cable cortado |
| `ventana_antes` | ventana | 85.8, 50.0 | La calle: farola, hombre del bombín, un grupo que llega |
| `puerta_antes` | rellano | 35.4, 54.1 | La puerta con la llave por dentro |

| Momento | Imagen |
|---|---|
| `relevo` | Wren con el abrigo puesto cruzándose con el grupo en una puerta |
| `despacho_vacio` | El despacho del Acto I con la lámpara recién encendida |
| `dobbs_sube` | Sombra de Dobbs con quinqué tras el cristal esmerilado |
| `tras_dobbs` | La sombra bajando la escalera |
| `pasos_escalera` | Varias sombras tras el cristal; en primer plano, una puerta que se cierra |
| `huida_archivo` | La puerta del 17 cerrándose sobre el despacho; en primer plano, hierba con escarcha |

## 6. Acto V

### `huesped_dieciocho` — La última fotografía
**Sinopsis:** el césped de Ashcombe Hollow, casi las 3:17. Los huéspedes posan muy quietas, con dos huecos y una silla vacía. Una cámara sin paño. Una puerta sola en mitad de la hierba. Un tren que espera poco. El paño negro lo lleváis vosotros.

**Plano:** exterior nocturno. Fachada y escalinata arriba; césped escarchado; cámara en el centro; carro-laboratorio del fotógrafo a la izquierda; una puerta en pie, sin pared, a la derecha; andén y vía abajo.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `cesped_camara` (inicio) | La cámara | 50 | 53 | 12 | 13 |
| `escalinata` | La escalinata | 50 | 20 | 27 | 13 |
| `carro` | El carro del fotógrafo | 17 | 52 | 13 | 16 |
| `puerta_sola` | La puerta sola | 83 | 50 | 12 | 16 |
| `apeadero` | El apeadero | 50 | 87 | 36 | 8 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `camara_final` | cesped_camara | 50, 51 | Cámara de fuelle, tapa del objetivo puesta |
| `fila_huespedes` | escalinata | 44, 18 | Los huéspedes en tres filas, vaho de una sola respiración |
| `dos_huecos` | escalinata | 58, 23 | Dos huecos entre figuras quietas |
| `wren_cesped` | escalinata | 70, 20 | Wren con la mano en el respaldo de una silla vacía |
| `placa_final` | carro | 14, 47 | Cubetas de revelado y caja de la placa |
| `libreta_nombres` | carro | 21, 58 | Lista de nombres con uno tachado |
| `puerta_cesped` | puerta_sola | 83, 48 | Puerta con un 17, en pie sobre la hierba |
| `finch_cesped` | puerta_sola | 77, 58 | Mrs. Finch con la bandeja de té |
| `bell_joven` | apeadero | 40, 87 | Jonah Bell a los 37 años, farol en mano, junto al tren |

| Momento | Imagen |
|---|---|
| `cesped` | Césped escarchado, grupo inmóvil ante la casa, cámara de espaldas |
| `fogonazo` | Destello de magnesio, caras blancas |
| `tras_fogonazo` | Humo de magnesio, una figura menos |
| `las_tres_diecisiete` | Todos mirando a la cámara, el paño negro en una mano |
| `bajo_el_velo` | Paño negro extendido, la nuca de alguien a punto de meterse debajo |
| `sitio_ocupado` | La cámara vista de frente con el paño hasta el suelo y la forma de alguien debajo; Wren, descubierto, a un lado |

### `tren_de_vuelta` — El tren de vuelta
**Sinopsis:** se cumple lo votado en el césped y sale el sol. Epílogo: cada elemento cuenta qué fue de alguien, según lo hecho en los cinco actos. Después se cierra el expediente y llega el desenlace.

**Plano:** exterior al alba. Prado arriba, con el rectángulo de hierba seca de una puerta; andén de madera a la izquierda; furgón de correos abierto a la derecha; coche salón abajo, a lo largo, visto sin techo.

| Zona | Etiqueta | x | y | rx | ry |
|---|---|---|---|---|---|
| `prado` (inicio) | El prado | 50 | 22 | 30 | 14 |
| `anden_alba` | El andén | 27 | 58 | 20 | 12 |
| `furgon_correo` | El furgón de correos | 73 | 58 | 20 | 12 |
| `coche_alba` | El coche salón | 50 | 86 | 34 | 9 |

| Elemento | Zona | pin | Qué se ve |
|---|---|---|---|
| `huella_puerta` | prado | 38, 20 | Rectángulo de hierba seca del tamaño de una puerta, una vaca al fondo |
| `finch_alba` | prado | 63, 24 | Bandeja con tazas y una tarjeta posada en la hierba |
| `bell_alba` | anden_alba | 19, 57 | Bell a los 37 años apagando un farol de un soplo |
| `hargreaves_alba` | anden_alba | 35, 60 | Hargreaves en el andén, manos en los bolsillos, pelos de perro en la manga |
| `saca_correo` | furgon_correo | 66, 56 | Saca de lona abierta con cartas, un telegrama y una postal de Margate |
| `periodico_alba` | furgon_correo | 80, 60 | Paquete de diarios atados con cordel |
| `marlowe_alba` | coche_alba | 38, 86 | Marlowe en su asiento, con el ojal vacío, junto a la ventanilla |
| `bolsillos` | coche_alba | 62, 86 | La fotografía de 1854 con los bordes vencidos, sobre una mesa del coche salón |

| Momento | Imagen |
|---|---|
| `tres_dieciocho` | Manos con frío alrededor de un reloj de bolsillo que marca las 3:18, la escalinata al fondo |
| `pasar_lista` | Una figura de la fila que parpadea y da un paso (solo en el desenlace «Pasar lista») |
| `amanecer` | Alba sobre un prado, sin casa |
| `cerrar_expediente` | Una carpeta cerrada sobre la mesa del coche salón, Londres por la ventanilla |
| `final_velada` | Placa de cristal negra sobre la hierba al sol |
| `final_olvido` | Un prado con el rectángulo de hierba seca de una puerta |
| `final_trueque` | Tren al alba, varios asientos con expresiones de haber olvidado algo |
| `final_huesped` | Fotografía de 1854 en una pared: el paño negro, y alguien debajo |
| `final_lista` | Andén lleno de gente de épocas distintas bajando de un tren |
| `final_notario` | Wren, muy viejo, sentado junto a la cámara, sonriendo |

### Desenlaces

| Id | Título | Cómo se alcanza |
|---|---|---|
| `velada` | La placa velada | Sacar la placa a la luz. Siempre posible |
| `olvido` | Recordarla mal | Cerrar la puerta contándola cada uno distinta (procedimiento de Ashcombe). Siempre posible |
| `trueque` | Un recuerdo a cambio | Aceptar el trato de Mrs. Finch. Siempre posible |
| `huesped` | Bajo el velo negro | Alguien decide, por sí mismo y con confirmación, quedarse |
| `lista` | Pasar lista | Cuatro o más «verdades» de los huéspedes reunidas en los actos II–IV |
| `notario` | El notario firma | Haber convencido a Wren, en el Acto IV o en el césped, de que se equivoca |

**Verdades** (recuerdos propios de los huéspedes; con cuatro se puede pasar lista): Eliza Thorne (`casos_especiales`), Capt. Gale (`san_bartolome`), Josiah Marlowe (`tren_nocturno`), Miles Hargreaves (`casos_especiales`), Daniel Shaw, Lily Holloway y los tres criados (`ashcombe_hollow`).

## 7. Personajes nuevos

| Id | Quién | Aspecto | Voz |
|---|---|---|---|
| `marlowe` | Josiah Marlowe, «difunto» desde 1879 | 60 años, mejillas rosadas, traje de paño de 1879 bien cepillado, crisantemo en el ojal | **voz nueva** (hombre) |
| `tibbs` | Sargento Enoch Tibbs | 64 años, corpulento, patillas blancas, manguitos, migas en la pechera | narrador |
| `quill` | Enfermera Winifred Quill | 52 años, alta, mandíbula firme, cofia blanca, manojo de llaves, ojeras | narrador |
| `oake` | Samuel Oake, delineante | 24 años, muy delgado, pelo cortado a tijera, dedos negros de carbón | narrador |
| `pym` | Mr. Lionel Pym, mayordomo | 70 años, diminuto, gafas gruesas, librea impecable | narrador |
| `pike` | Gideon Pike, editor | 55 años, ancho, bombín, puro sin encender, sonrisa de vendedor | narrador |
| `noakes` | Mr. Noakes, revisor | 45 años, flaco, gorra demasiado grande, silbato | narrador |

Con voz ya prevista: `crowe` (45, pulcro, manchas negras de nitrato en los dedos), `bell` (74, gorra ferroviaria), `finch` (45 desde 1854, llavero, vestido gris), `lady_margaret` (71, seda negra, perlas). Vuelven `hargreaves`, `dobbs`, `wren` y `voz_telefono`.

## 8. Documentos nuevos (`documentos/<id>`)

| Id | Qué es | Imagen |
|---|---|---|
| `doc_certificados` | Certificado de desaparición tipo | Impreso con firma y sello, papel nuevo |
| `doc_thorne` | Declaración de la hermana de Eliza Thorne, 1862 | Hoja de cuaderno policial azul |
| `doc_notas_crowe` | Notas de ensayo del Dr. Crowe | Cuaderno con dos columnas |
| `doc_acta_1854` | Acta de la Sociedad, 1854 | Página de libro verde con sello |
| `doc_libro_bell` | Cuaderno de servicio de Bell | Cuaderno ferroviario manchado de grasa |
| `doc_registro` | Registro de huéspedes de Ashcombe Hollow | Libro con dos columnas: entra, sale |
| `doc_procedimiento` | El manuscrito del círculo | Pergamino con círculo abierto y diecisiete trazos |
| `doc_carta_daniel` | Carta de Daniel Shaw | Papel con membrete de hotel Meridian |
| `doc_expediente_17` | El expediente completo | Carpetas alineadas con etiqueta |

## 9. Imágenes privadas (`privadas/<id>`)

| Id | Quién la ve | Imagen |
|---|---|---|
| `privadas/puerta_verde` | `photoA` en `la_puerta` | Puerta verde botella, 17 en pintura blanca, pomo de latón |
| `privadas/puerta_burdeos` | `photoB` en `la_puerta` | Puerta burdeos, 17 en cifras de latón, pomo de porcelana |
| `privadas/lista_tu_nombre` | todos, en `libreta_nombres` | Lista de nombres con el último legible solo a medias |
