// Everything the site says lives here and in index.html (English).
// To change Spanish copy, edit ES. To add photos, add a line to PROJECTS.

export const CONFIG = {
  email: 'humberto@swd-construction.com',
  // To receive requests directly by email, paste the access key from web3forms.com here.
  // The key is meant to be public: it can only send to the inbox it was created for.
  // While it is empty, the form prepares an email in the visitor's own email app.
  formKey: '',
  formEndpoint: 'https://api.web3forms.com/submit'
};

export const ES = {
  'skip': 'Ir a proyectos',
  'nav.projects': 'Proyectos', 'nav.services': 'Servicios', 'nav.contact': 'Contacto',
  'cta.bid': 'Solicitar bid', 'cta.projects': 'Ver proyectos',
  'hero.title': 'Construcción comercial, hecha para durar',
  'hero.text': 'SWD construye plazas, muros, senderos y cimientos para proyectos comerciales en Georgia. Baja y mira cómo se levanta una.',
  's1.title': 'Nivelar el terreno', 's1.text': 'Marcamos el trazo, excavamos las zapatas y damos forma a la tierra roja hasta que quede firme.',
  's2.title': 'Preparar la base', 's2.text': 'Primero va la piedra compactada. Después, la banda de concreto que mantiene cada adoquín en su línea.',
  's3.title': 'Colocar la piedra', 's3.text': 'Núcleo de bloque y cara de piedra. Los muros bajos rodean la plaza y un muro central la ancla.',
  's4.title': 'Poner los adoquines', 's4.text': 'Ladrillo en espina de pez, en dos colores, puesto pieza por pieza y cortado para seguir la curva.',
  's5.title': 'Terminar el entorno', 's5.text': 'Se conecta el sendero, se siembran las jardineras y se instalan los faroles.',
  'r1': 'Terreno', 'r2': 'Base', 'r3': 'Piedra', 'r4': 'Adoquín', 'r5': 'Entorno',
  'hero.still': 'SWD construye plazas, muros, senderos y cimientos para proyectos comerciales en Georgia.',
  'real.title': 'Construida en Lawrenceville',
  'real.text': 'Este es el Lawrenceville Gateway Trailhead. Arrastra el control para comparar el modelo 3D con la obra.',
  'real.alt': 'Equipo terminando la plaza de adoquín al atardecer, Lawrenceville Gateway Trailhead',
  'real.model': 'Modelo 3D', 'real.photo': 'Foto de obra', 'real.slider': 'Comparar modelo 3D y foto de obra',
  'projects.title': 'Proyectos', 'services.title': 'Lo que construimos',
  'prev': 'Anterior', 'next': 'Siguiente', 'close': 'Cerrar', 'video': 'Video', 'open': 'Ampliar',
  'bid.title': 'Mándanos tu proyecto', 'bid.text': 'Cuéntanos el alcance y comparte un enlace a los planos. Tu solicitud le llega directo a nuestro project manager.', 'bid.role': 'Project Manager',
  'opt': 'opcional', 'f.name': 'Tu nombre', 'f.company': 'Compañía', 'f.email': 'Correo electrónico', 'f.phone': 'Teléfono',
  'f.project': 'Nombre y lugar del proyecto', 'f.due': 'Fecha límite del bid', 'f.scope': 'Alcance del trabajo', 'f.plans': 'Enlace a los planos', 'f.notes': 'Detalles', 'f.send': 'Enviar solicitud',
  'e.required': 'Completa este campo.', 'e.email': 'Escribe un correo válido, como nombre@compania.com.', 'e.url': 'Pega el enlace completo, empezando con https://', 'e.sum': 'Revisa los campos marcados.', 'e.net': 'No se pudo enviar. Revisa tu conexión e intenta de nuevo, o escribe a',
  'done.ready': 'Tu solicitud está lista', 'done.readyText': 'Envíala desde tu correo a humberto@swd-construction.com. Si tu app de correo no se abrió, copia el texto.',
  'done.sent': 'Solicitud enviada', 'done.sentText': 'Le llegó a humberto@swd-construction.com.',
  'done.mail': 'Abrir correo', 'done.copy': 'Copiar solicitud', 'done.copied': 'Copiado', 'done.back': 'Editar solicitud',
  'm.subject': 'Solicitud de bid'
};
// English strings that only exist in script
export const EN = {
  'hero.still': 'SWD builds plazas, walls, walkways and foundations for commercial projects in Georgia.',
  'video': 'Video', 'open': 'Enlarge',
  'e.required': 'Fill in this field.', 'e.email': 'Enter a valid email, like name@company.com.', 'e.url': 'Paste the full link, starting with https://', 'e.sum': 'Check the marked fields.', 'e.net': 'The request was not sent. Check your connection and try again, or write to',
  'done.ready': 'Your request is ready', 'done.readyText': 'Send it from your email to humberto@swd-construction.com. If your email app did not open, copy the text.',
  'done.sent': 'Request sent', 'done.sentText': 'It went to humberto@swd-construction.com.', 'done.copied': 'Copied',
  'm.subject': 'Bid request'
};

const img = (f, en, es) => ({ src: `assets/img/${f}.webp`, sm: `assets/img/${f}-sm.webp`, en, es });
const vid = (f, en, es) => ({ video: `assets/video/${f}.mp4`, sm: `assets/video/${f}.webp`, en, es });

export const PROJECTS = [
  {
    id: 'lawrenceville', cover: 2, name: 'Lawrenceville Gateway Trailhead', place: 'Lawrenceville, Georgia',
    en: 'A circular plaza where the trail begins: stone seat walls, a center wall and herringbone brick in two colors.',
    es: 'Una plaza circular donde empieza el sendero: muros bajos de piedra, un muro central y ladrillo en espina de pez en dos colores.',
    items: [
      vid('lawrenceville-video-crew', 'Digging in red clay', 'Excavando en tierra roja'),
      vid('lawrenceville-video-plaza', 'Finished plaza', 'Plaza terminada'),
      img('lawrenceville-06-entrance', 'Trail entrance', 'Entrada del sendero'),
      img('lawrenceville-08-stone-corner', 'Stone wall', 'Muro de piedra'),
      img('lawrenceville-10-cleanup', 'Final cleanup', 'Limpieza final'),
      vid('lawrenceville-video-pavers', 'Pavers and concrete band', 'Adoquín y banda de concreto'),
      img('lawrenceville-01-grading', 'Grading', 'Nivelación'),
      img('lawrenceville-02-base', 'Stone base', 'Base de piedra'),
      img('lawrenceville-03-setting-pavers', 'Setting pavers', 'Colocando adoquín'),
      img('lawrenceville-04-herringbone', 'Herringbone brick', 'Ladrillo en espina de pez'),
      img('lawrenceville-12-wide', 'Plaza from the seat wall', 'Plaza desde el muro bajo')
    ]
  },
  {
    id: 'peachtree', cover: 2, name: 'Town Center Viewpoint', place: 'Peachtree Corners, Georgia',
    en: 'A curved concrete overlook built into the hillside, and the walkway that leads to it.',
    es: 'Un mirador curvo de concreto construido en la ladera y el sendero que llega hasta él.',
    items: [
      img('peachtree-09-path', 'Finished path', 'Sendero terminado'),
      vid('peachtree-video-overlook', 'Site from above', 'La obra desde arriba'),
      img('peachtree-07-overlook', 'Overlook and walkway', 'Mirador y sendero'),
      img('peachtree-01-excavation', 'Excavation', 'Excavación'),
      img('peachtree-02-footing', 'Footing', 'Zapata'),
      img('peachtree-03-formwork', 'Rebar and formwork', 'Varilla y formaleta'),
      img('peachtree-04-wall', 'Curved concrete wall', 'Muro curvo de concreto'),
      img('peachtree-06-slab', 'Fresh slab', 'Losa recién vaciada'),
      img('peachtree-10-skid-steer', 'Loading soil', 'Cargando tierra'),
      img('peachtree-11-layout', 'Walkway forms', 'Formaleta del sendero'),
      img('peachtree-08-sidewalk', 'Sidewalk', 'Acera'),
      vid('peachtree-video-loading', 'Moving soil', 'Moviendo tierra')
    ]
  },
  {
    id: 'athens', cover: 2, name: 'Historic Home Foundation', nameEs: 'Cimiento de casa histórica', place: 'Athens, Georgia',
    en: 'A new concrete foundation under a house more than 100 years old. We build what holds it up; the historic house stays as it is.',
    es: 'Una cimentación nueva de concreto para una casa de más de 100 años. Construimos lo que la sostiene; la casa histórica se queda como está.',
    items: [
      img('athens-07-opening', 'Window and door openings', 'Aberturas de ventana y puerta'),
      vid('athens-video-framing', 'Inside the foundation', 'Dentro de la cimentación'),
      img('athens-03-corner', 'New foundation wall', 'Muro de cimentación nuevo'),
      img('athens-05-lifted', 'House raised for the work', 'Casa elevada para la obra'),
      img('athens-01-doorway', 'Opening in the foundation', 'Abertura en la cimentación'),
      img('athens-04-saw', 'Framing station', 'Estación de corte'),
      img('athens-02-wall', 'Wall detail', 'Detalle del muro')
    ]
  },
  {
    id: 'augusta', cover: 2, name: 'Augusta University', place: 'Augusta, Georgia',
    en: 'A campus parking lot, from site work to new asphalt and fresh striping.',
    es: 'Un estacionamiento del campus, desde la preparación del terreno hasta el asfalto nuevo y las líneas pintadas.',
    items: [
      img('augusta-04-crosswalk', 'Marked walkway', 'Paso peatonal pintado'),
      img('augusta-02-asphalt', 'New asphalt', 'Asfalto nuevo'),
      img('augusta-03-striping', 'Striping', 'Líneas pintadas'),
      img('augusta-05-markings', 'Finished markings', 'Señalización terminada'),
      img('augusta-06-old-asphalt', 'Removing the old asphalt', 'Retirando el asfalto viejo'),
      img('augusta-01-excavator', 'Loading out debris', 'Retiro de escombros'),
      img('augusta-09-clearing', 'Clearing trees', 'Retiro de árboles'),
      img('augusta-07-grading', 'Grading', 'Nivelación'),
      img('augusta-08-new-base', 'Preparing the base', 'Preparando la base')
    ]
  },
  {
    id: 'gainesville', cover: 2, name: 'Block Wall', nameEs: 'Muro de bloque', place: 'Gainesville, Georgia',
    en: 'A tall block wall with a split-stone face and a clean, straight corner.',
    es: 'Un muro alto de bloque con textura de piedra y una esquina limpia y recta.',
    items: [
      img('gainesville-04-face', 'Wall and corner', 'Muro y esquina'),
      img('gainesville-02-corner', 'Corner detail', 'Detalle de la esquina'),
      img('gainesville-01-wall', 'Wall from the ground', 'El muro desde abajo'),
      img('gainesville-03-length', 'Full length of the wall', 'El muro a lo largo'),
      img('gainesville-05-side', 'Stepped end of the wall', 'Extremo escalonado del muro'),
      img('gainesville-06-geogrid', 'Block, gravel and geogrid', 'Bloque, grava y geomalla'),
      img('gainesville-07-first-courses', 'First courses', 'Primeras hiladas')
    ]
  },
  {
    id: 'norcross', cover: 2, name: 'Street Pavers and Concrete', nameEs: 'Adoquín y concreto en calles', place: 'Norcross, Georgia',
    en: 'Brick pavers set piece by piece at night, and concrete poured along the street.',
    es: 'Adoquín de ladrillo colocado pieza por pieza de noche y concreto vaciado junto a la calle.',
    items: [
      img('norcross-04-ramp', 'Sidewalk ramp', 'Rampa de la acera'),
      img('norcross-02-pour', 'Concrete pour', 'Vaciado de concreto'),
      img('norcross-01-pavers', 'Setting pavers at night', 'Colocando adoquín de noche'),
      img('norcross-03-curb', 'New curb', 'Bordillo nuevo'),
      img('norcross-05-curb-pour', 'Curb and gutter', 'Bordillo y cuneta'),
      img('norcross-06-corner', 'Curved corner', 'Esquina curva'),
      img('norcross-07-median', 'Concrete median', 'Separador de concreto')
    ]
  },
  {
    id: 'suwanee', cover: 2, name: 'Park Path and Stairs', nameEs: 'Sendero y escaleras del parque', place: 'Suwanee, Georgia',
    en: 'A curved concrete path through the park and a set of concrete stairs.',
    es: 'Un sendero curvo de concreto en el parque y unas escaleras de concreto.',
    items: [
      img('suwanee-05-walkway', 'Curved walkway', 'Acera curva'),
      img('suwanee-03-stairs', 'Concrete stairs', 'Escaleras de concreto'),
      img('suwanee-01-path', 'Curved path', 'Sendero curvo'),
      img('suwanee-06-finishing', 'Finishing the path', 'Acabado del sendero'),
      img('suwanee-04-stair-forms', 'Stair forms and rebar', 'Formaleta y varilla de la escalera'),
      img('suwanee-07-footing', 'Footing', 'Zapata')
    ]
  },
  {
    id: 'cobb', cover: 2, name: 'Creek Wall', nameEs: 'Muro del arroyo', place: 'Cobb County, Georgia',
    en: 'A long concrete wall formed and poured along a creek.',
    es: 'Un muro largo de concreto, formado y vaciado a lo largo de un arroyo.',
    items: [
      img('cobb-06-footing', 'Rebar and first pour', 'Varilla y primer vaciado'),
      img('cobb-02-pour', 'Fresh concrete in the forms', 'Concreto fresco en la formaleta'),
      img('cobb-01-creek-wall', 'Finished section', 'Tramo terminado'),
      img('cobb-03-crew-in-creek', 'Working in the creek', 'Trabajo en el arroyo'),
      img('cobb-04-stone-barrier', 'Stone barrier', 'Barrera de piedra')
    ]
  },
  {
    id: 'covington', cover: 2, name: 'Concrete Steps and Ramp', nameEs: 'Escalones y rampa de concreto', place: 'Covington, Georgia',
    en: 'New concrete steps, and a ramp and walkway that lead to the building.',
    es: 'Escalones nuevos de concreto, y una rampa y acera que llevan al edificio.',
    items: [
      img('covington-03-walkway', 'Finished walkway', 'Acera terminada'),
      img('covington-02-ramp', 'Ramp and walkway', 'Rampa y acera'),
      img('covington-01-steps', 'Concrete steps', 'Escalones de concreto'),
      img('covington-04-stair-forms', 'Stair forms', 'Formaleta de la escalera'),
      img('covington-05-walk-forms', 'Walkway forms', 'Formaleta de la acera'),
      img('covington-06-curve', 'Shaping the curve', 'Trazando la curva')
    ]
  },
  {
    id: 'charlotte', cover: 2, name: 'Retaining Wall', nameEs: 'Muro de contención', place: 'Charlotte, North Carolina',
    en: 'A block retaining wall that holds back a red clay slope, from the first course up.',
    es: 'Un muro de contención de bloque que sostiene una ladera de tierra roja, desde la primera hilada.',
    items: [
      img('charlotte-03-drive', 'Walls and new pavement', 'Muros y pavimento nuevo'),
      img('charlotte-06-block', 'Block detail', 'Detalle del bloque'),
      img('charlotte-01-wall', 'Wall going up', 'El muro en construcción'),
      img('charlotte-02-first-course', 'First course of block', 'Primera hilada de bloque'),
      img('charlotte-04-base', 'Starting the wall line', 'Inicio de la línea del muro'),
      img('charlotte-05-old-wall', 'Clearing the old timber', 'Retirando la madera vieja')
    ]
  },
  {
    id: 'sebring', cover: 2, name: 'Storefront Demolition', nameEs: 'Demolición de fachada', place: 'Sebring, Florida',
    en: 'Selective demolition at the front of a commercial building.',
    es: 'Demolición selectiva en la fachada de un edificio comercial.',
    items: [
      vid('sebring-video-demolition', 'Taking down the canopy', 'Retirando la marquesina'),
      img('sebring-03-opening', 'New opening in the wall', 'Abertura nueva en el muro'),
      img('sebring-01-demolition', 'Working on the entrance', 'Trabajo en la entrada'),
      img('sebring-04-wall', 'Cutting the block wall', 'Cortando el muro de bloque'),
      img('sebring-05-lift', 'Working from the lift', 'Trabajo desde la plataforma')
    ]
  }
];

export const SERVICES = [
  { id: 'site', img: 'peachtree-10-skid-steer', en: ['Site prep and grading', 'Excavation, trenching, shaping and loading out soil.'], es: ['Preparación y nivelación', 'Excavación, zanjas, nivelación y retiro de tierra.'] },
  { id: 'concrete', img: 'peachtree-03-formwork', en: ['Concrete', 'Footings, formed walls, slabs and curbs, straight or curved.'], es: ['Concreto', 'Zapatas, muros, losas y bordillos, rectos o curvos.'] },
  { id: 'pavers', img: 'lawrenceville-10-cleanup', en: ['Brick pavers', 'Herringbone fields, soldier borders and circles, cut to fit.'], es: ['Adoquín de ladrillo', 'Espina de pez, bordes y círculos, cortados a la medida.'] },
  { id: 'stone', img: 'lawrenceville-11-wall', en: ['Stone walls', 'Seat walls and block walls with a natural stone face.'], es: ['Muros de piedra', 'Muros bajos y muros de bloque con cara de piedra natural.'] },
  { id: 'walks', img: 'peachtree-08-sidewalk', en: ['Walkways and trails', 'Sidewalks and paths, from the first form board to the finished edge.'], es: ['Aceras y senderos', 'Aceras y caminos, desde la primera formaleta hasta el borde final.'] },
  { id: 'foundations', img: 'athens-01-doorway', en: ['Foundations and framing', 'Foundation walls, openings, insulation and wood framing.'], es: ['Cimientos y estructura', 'Muros de cimentación, aberturas, aislamiento y estructura de madera.'] }
];
