# Red de pistas

> ⚠ Spoilers.

Principio (diseño §7.1): cada conclusión importante se alcanza por **al menos tres pistas distintas**, en cualquier orden.

## Acto I — conclusiones y rutas

```mermaid
flowchart LR
  subgraph Conclusiones
    K1([La casa de la foto es Ashcombe Hollow])
    K2([Hay que tomar el tren a Hollow Halt])
    K3([Las 3:17 son la clave])
    K4([La habitación 17 es de un hotel Meridian])
    K5([Wren no es lo que parece])
    K6([Un investigador está ligado al fenómeno])
  end
  marco --> K1
  reverso --> K1
  llave_ashcombe --> K1
  agenda --> K2
  secante --> K2
  marco -. crítico: billete .-> K2
  reloj --> K3
  agenda --> K3
  telefono --> K3
  secante --> K3
  registro_quemado --> K4
  agenda --> K4
  nota --> K4
  testimonio_dobbs --> K5
  expediente_marlowe --> K5
  recibo_sociedad --> K5
  declaracion_hargreaves --> K5
  nota --> K6
  fotografia --> K6
  reverso --> K6
```

## Acto I — pistas

| Id | Tipo | Dónde | Cómo (sin tirada / éxito / crítico) |
|---|---|---|---|
| `nota` | esencial | escritorio | Leer (sin tirada) · tinta antigua en papel nuevo · papelería Hollis |
| `reloj` | esencial | pared | Siempre se ve parado a las 3:17 · detenido a mano · agujas giradas hacia atrás |
| `fotografia` | esencial | escritorio | Mirar (sin tirada) · albúmina auténtica · el hombre del bigote |
| `reverso` | esencial | fotografía | Leer el reverso (sin tirada): 18 nombres |
| `marco` | esencial | fotografía | Siempre «Ashcombe, 1854» · taller rural, marco gemelo · billete a Hollow Halt |
| `agenda` | esencial | cajón | Llave del reloj (siempre aparece) o forzar (siempre abre) · Crowe y fechas · «Ellos ya vinieron una vez» |
| `llave_ashcombe` | adicional | reloj | Aparece con cualquier resultado |
| `taza` | adicional | escritorio | Tocar: caliente · adormidera y plata · dosis para trance |
| `habitacion_cerrada` | **señuelo** | puerta | Cerrada por dentro · arañazos de tenazas (¡salió por fuera!) · los arañazos son antiguos |
| `telefono` | adicional | pared | Cable cortado · Bloomsbury 317 |
| `expediente_marlowe` | adicional | archivo | Siempre el expediente · 37 años sin cambios · firma idéntica en 1854 |
| `registro_quemado` | adicional | chimenea | Cenizas frías · hotel Meridian, hab. 17 · misma tinta que la nota |
| `testimonio_dobbs` | adicional | rellano | Nadie subió · voz de mujer, Wren no envejece · «no abran la habitación» |
| `secante` | adicional | escritorio | «3:17 — Hollow» · plumilla con tinta fresca negra |
| `recibo_sociedad` | adicional | escritorio | Wren, socio desde 1854 |
| `declaracion_hargreaves` | adicional | visita | «Wren no existe» · Casos Especiales · la orden vino de arriba |
| `rostro_inspector` | **peligrosa** | visita | Requiere haber visto al hombre del bigote; cuesta Estabilidad |

## El señuelo es justo

El éxito al examinar la puerta sugiere que alguien cerró desde fuera con tenazas: una explicación racional coherente. Un crítico —o volver sobre ello con cuidado— revela que los arañazos son antiguos. Además, el polvo intacto del alféizar, el testimonio de Dobbs («nadie bajó») y el té caliente en una habitación helada contradicen la hipótesis.

## Actos II–V — conclusiones importantes

Todas se apoyan en tres pistas o más, repartidas en más de un sitio.

| Conclusión | Actos | Pistas |
|---|---|---|
| La habitación aparece donde dos la recuerdan igual | II–III | `habitacion_dibujada`, `dibujos_discrepan`, `notas_crowe`, `teoria_crowe`, `puerta_recordada` |
| Recordarla distinta la cierra | II–V | `dibujos_discrepan`, `recado_bell`, `procedimiento`, `puerta_se_borra`, `puerta_flaquea` |
| Cada salida se paga | II–V | `confesion_hargreaves`, `margaret_confiesa`, `testimonio_bell`, `libro_bell`, `testimonio_marlowe`, `consejo_noakes`, `registro_huespedes`, `pagos_sotano`, `fila_borrosa`, `trato_finch` |
| Un recuerdo propio puede soltar a un huésped («Pasar lista») | II–V | `verdad_thorne`, `verdad_hargreaves`, `brindis_nombres`, `verdad_gale`, `verdad_marlowe`, `pasajeros_tunel`, `procedimiento`, `verdad_daniel`, `verdad_lily`, `verdad_servicio`, `crowe_perdido`, `uno_se_mueve` |
| Una fotografía sin fijar se pierde a la luz | II–V | `mezcla_fijadora`, `acta_1854`, `placa_sin_fijar`, `placa_decision` |
| El dieciocho es quien mira la fotografía | II–V | `acta_1854`, `copa_dieciocho`, `pano_ausente`, `velo_negro`, `silla_dieciocho`, `expediente_completo`, `camara_espera`, `nombre_dieciocho` |
| Wren se equivoca al buscar al dieciocho | II–IV | `teoria_crowe`, `acta_1854`, `procedimiento`, `silla_dieciocho` |
| Crowe fabricó tres desapariciones | II–III | `certificados`, `ingresos_falsos`, `pacientes_ocultos`, `libro_cuentas`, `verdad_servicio` |
| Los papeles falsos los retienen | III–IV | `verdad_lily`, `expediente_completo`, `pagina_meridian` |
| Los investigadores prepararon el despacho | IV | `dos_veces`, `tinta_parda`, `nota_blanca`, `desde_la_ventana` |
| Los investigadores estuvieron en 1854 | III | `equipaje_propio`, `visita_previa`, `huecos_foto` |
| Daniel Shaw está dentro | III–IV | `correo_casa`, `verdad_daniel`, `carta_daniel` |
| Quien ha estado dentro no envejece | II–III | `confesion_hargreaves`, `wren_eterno`, `retrato_gemelo` |
| La habitación comunica con otros momentos | II–IV | `diario_futuro`, `reflejo_regreso`, `grabacion`, `correo_casa`, `visita_previa`, `nota_blanca`, `llamada_cruzada`, `ventana_epocas` |
| Lady Margaret protege el apellido | II–III | `carta_quemada`, `libro_cuentas`, `encargo_pike` |

Hay conclusiones menores (qué temía Mrs. Finch, quién paga a Pike, a qué hora vuelve el tren) con una o dos pistas: enriquecen, pero ninguna decisión depende de ellas.

## Actos II–V — pistas

La columna «Cómo» dice qué acción la descubre y si hace falta tirar. Las esenciales salen con cualquier resultado.

### El sótano del Yard (`casos_especiales`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `carta_quemada` | Una orden con ciervo | adicional | Examinar la orden (con éxito) · Rescatar el papel (con cualquier resultado) |
| `confesion_hargreaves` | El hombre que tiene cincuenta años | adicional | Un hombre a oscuras (al llegar) · Preguntar quién le dio el puesto (sin tirada) · Dejarle marchar (sin tirada) |
| `verdad_hargreaves` | Un perro llamado Sultán | adicional | Enseñarle la fotografía (sin tirada) · Convencerle de que mire la fotografía (con éxito) |
| `opinion_tibbs` | Lo que huele el sargento Tibbs | adicional | Preguntarle por los expedientes (con cualquier resultado) |
| `consultas_crowe` | El libro de consultas | adicional | Leer las firmas (sin tirada) |
| `certificados` | Siete papeles idénticos | **esencial** | Leer los expedientes (sin tirada) · Comparar papel y tinta (con éxito) |
| `verdad_thorne` | Eliza silbaba al coser | adicional | Buscar algo más que el certificado (con éxito) · Despegar la hoja con vapor (sin tirada) |
| `certificado_1879` | El muerto sin entierro | adicional | Examinar el certificado (con cualquier resultado) |
| `taza_caliente` | La taza sigue caliente | adicional | Tocarla (sin tirada) |
| `planos_meridian` | Los tres hoteles Meridian | adicional | Extender los planos (con cualquier resultado) |
| `cronicas_retiradas` | Las crónicas que nadie publicó | adicional | Leer las noticias retiradas (sin tirada) |

### El sanatorio de Larkfield (`sanatorio_larkfield`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `habitacion_dibujada` | La habitación que otros recuerdan | adicional | Beber la infusión (sin tirada) · Hablar con él (con cualquier resultado) · Compararlos (con éxito) |
| `teoria_crowe` | Dos para abrir, dieciocho para siempre | adicional | Discutir con él de memoria (con cualquier resultado) |
| `crimen_crowe` | Tres misterios de imprenta | adicional | Acusarle por los tres de este año (sin tirada) · Registrar los impresos (con cualquier resultado) |
| `muerte_catherine` | Las cartas de Catherine | adicional | Preguntar por Catherine Ashcombe (sin tirada) |
| `ingresos_falsos` | Tres apellidos de árbol | adicional | Revisar los ingresos de este año (con cualquier resultado) · Descoser las etiquetas (con cualquier resultado) |
| `ventana_fenn` | Señas con un espejo | adicional | Conversar con él (sin tirada) · Mirar por la mirilla (sin tirada) |
| `nombres_cambiados` | «Este no soy yo» | adicional | Enseñarle la fotografía (sin tirada) |
| `dibujos_discrepan` | Puerta verde, puerta burdeos | adicional | Compararlos (con éxito) |
| `notas_crowe` | El cuaderno de ensayos | **esencial** | Leer el cuaderno de ensayos (sin tirada) |
| `mezcla_fijadora` | La mezcla de Crowe | adicional | Analizar los frascos (con cualquier resultado) |
| `certificados` | Siete papeles idénticos | **esencial** | Registrar los impresos (con cualquier resultado) |
| `pacientes_ocultos` | Agnes, Henrietta y Samuel | **esencial** | Hablar con ellas (sin tirada) |

### La Sociedad de San Bartolomé (`san_bartolome`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `brindis_nombres` | Los nombres de pila | adicional | Brindar por sus nombres de pila (con cualquier resultado) |
| `margaret_confiesa` | Lo que dio Lady Margaret | adicional | Preguntarle por la llamada de las nueve (sin tirada) · Preguntarle qué vio en la casa (con éxito) |
| `crimen_crowe` | Tres misterios de imprenta | adicional | Poner Larkfield sobre la mesa (sin tirada) |
| `wren_eterno` | El codo gastado de Wren | adicional | Preguntarle por Wren (con cualquier resultado) |
| `verdad_gale` | Un capitán que temía el agua | adicional | Examinar al capitán Gale (con éxito) · Desatornillar la placa (sin tirada) |
| `copa_dieciocho` | La copa de quien mire | adicional | Leer los nombres grabados (sin tirada) |
| `ficha_circulo` | El segundo ejemplar | adicional | Buscar el símbolo del círculo (con cualquier resultado) |
| `acta_1854` | El acta de la fotografía | **esencial** | Leer el acta de 1854 (sin tirada) · Descifrar la nota al margen (con éxito) |
| `libro_cuentas` | Huéspedes y silencio | adicional | Seguir el dinero (con cualquier resultado) |
| `pano_ausente` | La huella del paño | adicional | Examinar la vitrina (con cualquier resultado) |
| `llamada_club` | Alguien sube una escalera | peligrosa | Pedir ese número (sin tirada) |
| `retrato_corregido` | La sonrisa corregida | adicional | Mirarlo de cerca (con éxito) |

### La caseta de Jonah Bell (`caseta_bell`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `recado_bell` | El recado de 1854 | adicional | Preguntar qué dijisteis entonces (sin tirada) |
| `velo_negro` | El velo negro | adicional | Abrir el paquete (sin tirada) |
| `testimonio_bell` | El hombre del farol | **esencial** | Dejarle contar aquella noche (sin tirada) · Preguntarle por los que bajaron del tren (con éxito) |
| `campanas_bell` | Las campanadas de Bell | adicional | Preguntar cuándo ha sonado (con cualquier resultado) |
| `libro_bell` | Menos uno, más otro | adicional | Leer el turno de aquella noche (sin tirada) |
| `ramal_borrado` | El ramal raspado | adicional | Mirarlo a contraluz (con cualquier resultado) |

### El tren de las 23:50 (`tren_nocturno`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `pasajeros_tunel` | Los pasajeros del túnel | adicional | Encender una cerilla (sin tirada) · Preguntar quién anda ahí (con cualquier resultado) · No moverse hasta que haya luz (sin tirada) |
| `encargo_pike` | Quién paga a Gideon Pike | adicional | Venderle una copia (sin tirada) · Ofrecerle una historia mejor (sin tirada) · Hacerle hablar (con éxito) |
| `estacion_errante` | La estación que cambia de condado | adicional | Rascar la pintura (con éxito) |
| `diario_futuro` | El diario de dentro de cuatro días | adicional | Leer la portada (sin tirada) |
| `testimonio_marlowe` | Marlowe, difunto | **esencial** | Sentarse con él (sin tirada) · Preguntarle cómo salió (sin tirada) |
| `verdad_marlowe` | Las flores le hacen estornudar | adicional | Ayudarle a recordar algo suyo (con éxito) · Pedirle permiso para abrirla (sin tirada) |
| `consejo_noakes` | El consejo del revisor | adicional | Preguntar por la vuelta (con cualquier resultado) |
| `dos_veces` | Primero al irse | adicional | Decirle que lo visteis en Hatton Row (sin tirada) |
| `reflejo_regreso` | Los que vuelven | peligrosa | Mirar el reflejo (sin tirada) |
| `equipaje_propio` | Equipaje a vuestro nombre | adicional | Leer las etiquetas (sin tirada) |
| `viaje_crowe` | Crowe viajó anoche | adicional | Abrir una caja (con cualquier resultado) |

### Ashcombe Hollow (`ashcombe_hollow`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `silla_dieciocho` | La silla de quien mire | adicional | Preguntar por la silla vacía (sin tirada) |
| `puerta_se_borra` | Dos recuerdos, ninguna puerta | adicional | Que cada uno mantenga su recuerdo (sin tirada) |
| `puerta_recordada` | La puerta que habéis hecho | adicional | Acordar que es verde (sin tirada) · Acordar que es burdeos (sin tirada) |
| `correo_casa` | El correo de la casa | adicional | Revisar las cartas (sin tirada) |
| `registro_huespedes` | Entra uno, sale otro | **esencial** | Leer las dos columnas (sin tirada) |
| `retrato_gemelo` | El marco gemelo | adicional | Destapar el marco gemelo (sin tirada) |
| `visita_previa` | «Aún no lo han hecho» | adicional | Preguntarle cuándo estuvisteis aquí (sin tirada) |
| `miedo_finch` | Una casa sin pasos | adicional | Preguntarle por ella (con cualquier resultado) |
| `grabacion` | El disco que habla de mañana | **esencial** | Poner el disco (sin tirada) · Examinar el disco (con éxito) |
| `verdad_daniel` | El compás doce | adicional | Leer la partitura (sin tirada) |
| `procedimiento` | Cómo se cierra una habitación | **esencial** | Leer el procedimiento (sin tirada) · Interpretar el símbolo (con éxito) |
| `verdad_servicio` | Y servicio | adicional | Buscar quién servía en 1854 (sin tirada) |
| `placa_sin_fijar` | La placa que no ha terminado | **esencial** | Mirar la placa a la luz roja (sin tirada) · Averiguar por qué se mueven (con éxito) |
| `segundo_piso` | El piso de la ventana | adicional | Repasarlas una por una (con éxito) |
| `verdad_lily` | «Soy Lily» | adicional | Examinar la cama del fondo (sin tirada) |
| `pagos_sotano` | Lo que dejaron los demás | adicional | Abrir un hueco (con cualquier resultado) |

### La habitación 17 (`habitacion_17`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `plan_wren` | La cuenta de Wren | adicional | El notario (al llegar) · Preguntarle a quién ha elegido (sin tirada) |
| `crowe_borrado` | Papeles sin firma | peligrosa | Decirle cómo se llama (sin tirada) · Su nombre, a cambio de una confesión (sin tirada) · No decirle nada (sin tirada) |
| `autor_nota` | El calco | adicional | El calco (al llegar) |
| `wren_convencido` | El notario rectifica | adicional | Demostrarle que la cuenta está mal (sin tirada) · Pedirle que no lo haga (con éxito) |
| `llamada_cruzada` | El otro extremo de la línea | adicional | Descolgar (sin tirada) · Descolgar (sin tirada) |
| `carta_daniel` | La carta de Daniel | adicional | Mirar bajo el colchón (sin tirada) |
| `tinta_parda` | Tinta vieja, papel nuevo | adicional | Escribir una línea (sin tirada) |
| `nota_blanca` | La nota sin escribir | adicional | Volver a leerla (sin tirada) |
| `expediente_completo` | El expediente de los diecisiete | **esencial** | Leer el expediente (sin tirada) · Corregir las carpetas (sin tirada) |
| `camara_espera` | La cámara que espera | peligrosa | Mirar por detrás (sin tirada) · Acercar el paño negro (con cualquier resultado) |
| `ventana_epocas` | Seis cristales, seis horas | adicional | Mirar cristal por cristal (sin tirada) |
| `espejo_vacio` | «¿Falta poco?» | adicional | Mirarse (sin tirada) |
| `crowe_perdido` | Un error de método | adicional | Hablar con él (sin tirada) |

### Hatton Row, veinte minutos antes (`despacho_vispera`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `preparativos` | Fuisteis vosotros | adicional | Pararlo a las 3:17 (sin tirada) · Escribir la nota (sin tirada) · Intentar escribir otra cosa (con éxito) · Echar la llave, dos vueltas (sin tirada) |
| `huecos_foto` | Recién llegados a la fotografía | adicional | Mirar los huecos (sin tirada) |
| `pagina_meridian` | La página del Meridian | adicional | Leer la página antes de esconderla (sin tirada) |
| `desde_la_ventana` | Desde el otro lado del cristal | adicional | Mirar a la calle (sin tirada) |

### La última fotografía (`huesped_dieciocho`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|
| `fila_borrosa` | Los que se movieron | adicional | Recorrer las filas (sin tirada) |
| `uno_se_mueve` | «Eso era» | adicional | Decirle a uno algo verdadero de su vida (sin tirada) |
| `wren_convencido` | El notario rectifica | adicional | Volver a hablarle de la cuenta (sin tirada) · Convencerle de que se equivoca (con éxito) |
| `placa_decision` | Cualquiera de las dos, pero ya | adicional | Pensar qué se puede hacer con ella (sin tirada) |
| `nombre_dieciocho` | El nombre tachado | peligrosa | Leer el último nombre (sin tirada) |
| `puerta_flaquea` | Una puerta avergonzada | adicional | Probar a recordarla mal (con cualquier resultado) |
| `trato_finch` | Uno bueno de cada uno | adicional | Preguntarle qué pide (sin tirada) |

### El tren de vuelta (`tren_de_vuelta`)

| Id | Nombre | Tipo | Cómo |
|---|---|---|---|

## El crimen y lo que no lo es

Los certificados parecen todos iguales, y esa es la trampa: cuatro son antiguos y tres se imprimieron este año. El papel de Hollis & Sons, los ingresos con apellidos de árbol, las etiquetas cosidas encima, las campanas de Bell (que no sonaron en 1891) y los libros de cuentas llevan por separado a Crowe. Las otras cuatro ausencias no se explican así.

La taza de té sigue caliente en el Acto I, en el Yard, en la víspera y en Margate. No hay ninguna pista que lo explique, a propósito.

## Comprobaciones automáticas

`tests/content.test.ts` verifica que:

- toda pista esencial se obtiene en **todos** los resultados (éxito y fallo) de al menos una acción;
- cada pista, nota privada, documento y momento referenciado existe;
- cada flag usado en una condición lo establece alguna acción;
- toda pista y toda nota privada se usa en algún sitio.
- las pistas esenciales no pueden salir solo de la acción que cierra una escena.

`tests/campaign-walk.test.ts` juega partidas enteras y comprueba que, entre todas, aparecen todas las pistas y todas las notas.
