# Red de pistas — Capítulo I

> ⚠ Spoilers.

Principio (diseño §7.1): cada conclusión importante se alcanza por **al menos tres pistas distintas**, en cualquier orden.

## Conclusiones y rutas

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

## Pistas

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

## Comprobaciones automáticas

`tests/content.test.ts` verifica que:

- toda pista esencial se obtiene en **todos** los resultados (éxito y fallo) de al menos una acción;
- cada pista, nota privada, documento y momento referenciado existe;
- cada flag usado en una condición lo establece alguna acción;
- toda pista y toda nota privada se usa en algún sitio.
