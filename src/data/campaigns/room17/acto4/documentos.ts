/** Documentos y notas privadas del Capítulo IV. */
import type { CampaignDef } from '../../../../engine/narrative/content-schema';

export const DOCUMENTS_ACTO4: CampaignDef['documents'] = [
  {
    id: 'doc_expediente_17',
    reader: 'wren',
    title: 'El expediente de la habitación 17',
    kind: 'agenda',
    body: [
      'Diecisiete carpetas. Un mismo nacimiento, una misma hora, un mismo médico. He copiado estos datos tantas veces que ya no sé si los describo o si los impongo.',
      'Consta que nadie sale sin dejar algo. Consta que yo dejé mi edad.',
      'Separador dieciocho: quien mire. A ser posible, quien escribió la nota.',
    ],
    footer: 'Doy fe. F. Wren. (Treinta y siete firmas idénticas, una por año.)',
  },
  {
    id: 'doc_carta_daniel',
    title: 'Carta de Daniel Shaw',
    kind: 'carta',
    body: [
      'Nellie: no vengas. Estoy bien. Hay una cama, hay una mesa y, por las noches, alguien al otro lado de la pared toca el piano peor que yo.',
      'Me han puesto una fecha de nacimiento que no es la mía y empiezo a celebrarla. Si me olvido de junio, acuérdate tú.',
      'He roto seis cartas iguales. Todas acababan mal. Esta acaba así: ven.',
    ],
    footer: 'D. (Papel con membrete del hotel Meridian. Fechada la semana pasada.)',
  },
];

export const PRIVATE_MESSAGES_ACTO4: CampaignDef['privateMessages'] = [
  {
    id: 'msg_sin_crowe',
    title: '¿Qué médico?',
    body: 'Miras al hombre descalzo y no le has visto en tu vida. Los demás hablan de un tal Crowe como si tú también debieras saber quién es. Intentas ser amable. Tal vez se han confundido ellos. Tal vez llevan días confundidos.',
  },
  {
    id: 'msg_con_crowe',
    title: 'Un nombre que se te queda',
    body: 'Silas Crowe. A ti no se te borra, y no sabes por qué. Quizá porque en algún sitio lo tienes escrito. Hay gente a tu lado que ya no te cree. Eres quien puede decirlo en voz alta, y también quien puede callarse.',
  },
  {
    id: 'msg_pembroke_certifica',
    title: 'Un certificado más',
    body: 'El hombre descalzo te tira de la manga. «Usted es médico. Se le nota en las manos. ¿Podría certificarme? Que estoy vivo, digo. Con que lo firme alguien, me vale». Te tiende la pluma. Esta vez el paciente está delante.',
  },
  {
    id: 'msg_autor',
    title: 'Tu letra',
    body: 'Wren te mira como se mira a un pariente lejano. Tú no has escrito esa nota. Todavía. Y de pronto sabes tres cosas: que la escribirás, que será para protegerlos y que el sitio de debajo del paño lleva desde 1854 esperándote a ti. Nadie puede sentarte en él. Solo tú.',
  },
  {
    id: 'msg_tu_llamada',
    title: 'Al otro lado',
    body: 'Has oído tu nombre dicho por tu propia boca, sin haberla abierto. La voz sale de ti como sale el aliento cuando hace frío. Está cansada. Quieres añadir algo, avisar, explicarlo. Se corta justo antes, igual que la otra vez.',
  },
  {
    id: 'msg_shaw_carta',
    title: 'La carta que falta',
    body: 'Es la séptima. La que recibiste tú en casa era la sexta, y acababa mal. Reconoces el gancho de la D y una mancha de mermelada. Daniel nunca supo escribir sin comer.',
  },
  {
    id: 'msg_reed_camara',
    title: 'Un arañazo en el latón',
    body: 'El objetivo tiene un arañazo en forma de siete. Se lo hiciste tú al tuyo hace dos inviernos, contra una farola de Fleet Street. Esta cámara tiene cuarenta años. Sacas la tuya de la funda y comparas los dos arañazos. Son el mismo.',
  },
  {
    id: 'msg_vale_ventana',
    title: 'El cristal de tu estudio',
    body: 'En uno de los cristales ves tu estudio, hace veinte años. Estás ante la chimenea con el manuscrito en la mano, y dudas. Detrás de ti hay alguien mayor que te habla al oído hasta que lo sueltas. Tardas en reconocerle porque nunca te has visto de espaldas.',
  },
  {
    id: 'msg_ashcombe_ventana',
    title: 'El cristal del jardín',
    body: 'En una esquina del cristal del páramo hay un banco, y en el banco, Catherine. Escribe con el papel apoyado en la rodilla. Levanta la cabeza como si alguien la llamara, mira hacia aquí y sonríe. Luego sigue con la carta. Ya sabes para quién era.',
  },
  {
    id: 'msg_holloway_espejo',
    title: 'Detrás del vaho',
    body: 'Debajo de «¿Falta poco?» alguien ha dibujado un ganso muy feo. Lily dibujaba así. Apoyas la mano en el espejo y, al otro lado, el vaho se aclara con la forma de una mano más pequeña.',
  },
  {
    id: 'msg_escribirla',
    title: 'La última letra',
    body: 'Al cerrar la última letra has sentido lo mismo que al soltar la mano de alguien en un andén. Ahora entiendes para quién la has escrito: para ti, dentro de veinte minutos, cuando todavía no sepas nada y puedas elegir otra cosa.',
  },
  {
    id: 'msg_tachado',
    title: 'El nombre dieciocho',
    body: 'El último nombre era el tuyo. Entero, bien escrito, con tu segundo apellido, que aquí no conoce nadie. Lo has tachado. Si lo cuentas, prepárate: a lo mejor los demás te dicen que ellos han leído otro.',
  },
];
