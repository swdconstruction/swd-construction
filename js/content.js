export const CONFIG = {
  email: 'humberto@swd-construction.com',
  // Access key from web3forms.com. While it is empty, the form opens the visitor's email app instead.
  formKey: '',
  formEndpoint: 'https://api.web3forms.com/submit'
};

export const ES = {
  title: 'SWD Construction | Concreto, adoquín y preparación de terreno',
  skip: 'Ir a proyectos',
  'nav.projects': 'Proyectos',
  'nav.services': 'Servicios',
  'nav.contact': 'Contacto',
  'cta.bid': 'Solicitar bid',
  'cta.projects': 'Ver proyectos',
  'cta.call': 'Llamar',
  'hero.title': 'Construcción comercial, hecha para durar',
  'hero.text':
    'SWD construye plazas, muros, senderos y cimientos para proyectos comerciales en Georgia. Baja y mira cómo se levanta una.',
  's1.title': 'Nivelar el terreno',
  's1.text': 'Marcamos el trazo, excavamos las zapatas y damos forma a la tierra roja hasta que quede firme.',
  's2.title': 'Preparar la base',
  's2.text':
    'Primero va la piedra compactada. Después, la banda de concreto que mantiene cada adoquín en su línea.',
  's3.title': 'Colocar la piedra',
  's3.text': 'Núcleo de bloque y cara de piedra. Los muros bajos rodean la plaza y un muro central la ancla.',
  's4.title': 'Poner los adoquines',
  's4.text':
    'Ladrillo en espina de pez, en dos colores, puesto pieza por pieza y cortado para seguir la curva.',
  's5.title': 'Terminar el entorno',
  's5.text': 'Se conecta el sendero, se siembran las jardineras y se instalan los faroles.',
  r1: 'Terreno',
  r2: 'Base',
  r3: 'Piedra',
  r4: 'Adoquín',
  r5: 'Entorno',
  'hero.still': 'SWD construye plazas, muros, senderos y cimientos para proyectos comerciales en Georgia.',
  'real.title': 'Construida en Lawrenceville',
  'real.text':
    'Este es el Lawrenceville Gateway Trailhead. Arrastra el control para comparar el modelo 3D con la obra.',
  'real.alt': 'Equipo terminando la plaza de adoquín al atardecer, Lawrenceville Gateway Trailhead',
  'real.model': 'Modelo 3D',
  'real.photo': 'Foto de obra',
  'real.slider': 'Comparar modelo 3D y foto de obra',
  'projects.title': 'Proyectos',
  'services.title': 'Lo que construimos',
  onward: 'Siguiente etapa',
  prev: 'Anterior',
  next: 'Siguiente',
  close: 'Cerrar',
  video: 'Video',
  more: 'Ver los # proyectos',
  'bid.title': 'Mándanos tu proyecto',
  'bid.text':
    'Cuéntanos el alcance y comparte un enlace a los planos. Tu solicitud le llega directo a nuestro project manager.',
  'bid.role': 'Project Manager',
  opt: 'opcional',
  'f.name': 'Tu nombre',
  'f.company': 'Compañía',
  'f.email': 'Correo electrónico',
  'f.phone': 'Teléfono',
  'f.project': 'Nombre y lugar del proyecto',
  'f.due': 'Fecha límite del bid',
  'f.scope': 'Alcance del trabajo',
  'f.plans': 'Enlace a los planos',
  'f.notes': 'Detalles',
  'f.send': 'Enviar solicitud',
  'f.sending': 'Enviando…',
  'f.privacy': 'Cómo usamos tus datos',
  'foot.privacy': 'Privacidad',
  'e.required': 'Completa este campo.',
  'e.email': 'Escribe un correo válido, como nombre@compania.com.',
  'e.url': 'Pega el enlace completo, empezando con https://',
  'e.sum': 'Revisa los campos marcados.',
  'e.net': 'No se pudo enviar. Revisa tu conexión e intenta de nuevo, o escribe a',
  'done.ready': 'Tu solicitud está lista',
  'done.readyText':
    'Envíala desde tu correo a humberto@swd-construction.com. Si tu app de correo no se abrió, copia el texto.',
  'done.sent': 'Solicitud enviada',
  'done.sentText': 'Le llegó a humberto@swd-construction.com.',
  'done.mail': 'Abrir correo',
  'done.copy': 'Copiar solicitud',
  'done.copied': 'Copiado',
  'done.back': 'Editar solicitud',
  'm.subject': 'Solicitud de bid'
};

export const EN = {
  title: 'SWD Construction | Commercial Concrete, Pavers and Site Work',
  'f.sending': 'Sending…',
  'hero.still': 'SWD builds plazas, walls, walkways and foundations for commercial projects in Georgia.',
  video: 'Video',
  more: 'Show all # projects',
  'e.required': 'Fill in this field.',
  'e.email': 'Enter a valid email, like name@company.com.',
  'e.url': 'Paste the full link, starting with https://',
  'e.sum': 'Check the marked fields.',
  'e.net': 'The request was not sent. Check your connection and try again, or write to',
  'done.ready': 'Your request is ready',
  'done.readyText':
    'Send it from your email to humberto@swd-construction.com. If your email app did not open, copy the text.',
  'done.sent': 'Request sent',
  'done.sentText': 'It went to humberto@swd-construction.com.',
  'done.copied': 'Copied',
  'm.subject': 'Bid request'
};

const img = (name, en, es) => ({ path: `assets/img/${name}`, en, es });
const vid = (name, en, es) => ({ path: `assets/video/${name}`, video: true, en, es });

export const PROJECTS = [
  {
    id: 'lawrenceville',
    cover: 2,
    name: 'Lawrenceville Gateway Trailhead',
    place: 'Lawrenceville, Georgia',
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
    id: 'peachtree',
    cover: 2,
    name: 'Town Center Viewpoint',
    place: 'Peachtree Corners, Georgia',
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
    id: 'athens',
    cover: 2,
    name: 'Historic Home Foundation',
    nameEs: 'Cimiento de casa histórica',
    place: 'Athens, Georgia',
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
    id: 'augusta',
    cover: 2,
    name: 'Augusta University',
    place: 'Augusta, Georgia',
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
    id: 'brew-calhoun',
    cover: 1,
    name: '7 Brew Calhoun',
    place: 'Calhoun, Georgia',
    en: 'A drive-thru coffee shop built from the ground up, from the site work to the finished building.',
    es: 'Una cafetería con servicio para autos, construida desde cero: del terreno al edificio terminado.',
    items: [
      img('brew-calhoun-01-front', 'Drive-thru window', 'Ventana de servicio'),
      img('brew-calhoun-03-corner', 'Entrance and parking', 'Entrada y estacionamiento'),
      img('brew-calhoun-02-side', 'Finished building', 'Edificio terminado')
    ]
  },
  {
    id: 'gainesville',
    cover: 2,
    name: 'Block Wall',
    nameEs: 'Muro de bloque',
    place: 'Gainesville, Georgia',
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
    id: 'pelham',
    cover: 2,
    name: 'Poured Concrete Wall',
    nameEs: 'Muro de concreto',
    place: 'Pelham, Georgia',
    en: 'A long retaining wall, from the cut in red clay to the rebar, the forms and the pour.',
    es: 'Un muro de contención largo: del corte en tierra roja al acero, la formaleta y el vaciado.',
    items: [
      img('pelham-01-cut', 'Cutting the bank', 'Cortando el terreno'),
      img('pelham-02-rebar', 'Footing rebar', 'Acero de la zapata'),
      img('pelham-03-wall', 'Finished wall', 'Muro terminado'),
      img('pelham-04-length', 'Forms removed', 'Sin formaletas'),
      img('pelham-05-footing', 'Pouring the footing', 'Vaciando la zapata'),
      img('pelham-06-forms', 'Forms standing', 'Formaletas en pie'),
      img('pelham-07-pour', 'Filling the forms', 'Llenando la formaleta'),
      img('pelham-08-top', 'Top of the wall', 'Corona del muro'),
      img('pelham-09-crew', 'Crew on the rebar', 'Equipo en el acero')
    ]
  },
  {
    id: 'canton',
    cover: 2,
    name: 'Wall Between Homes',
    nameEs: 'Muro entre viviendas',
    place: 'Canton, Georgia',
    en: 'An old timber wall replaced with a block retaining wall, drainage and stone caps.',
    es: 'Un muro viejo de madera reemplazado por uno de bloque, con drenaje y remate de piedra.',
    items: [
      img('canton-01-before', 'Old timber wall', 'Muro viejo de madera'),
      img('canton-02-drain', 'Old drain pipe out', 'Tubería vieja retirada'),
      img('canton-03-finished', 'Finished wall', 'Muro terminado'),
      img('canton-06-blocks', 'Block courses going up', 'Hiladas de bloque'),
      img('canton-07-pipe', 'Drain behind the wall', 'Drenaje detrás del muro'),
      img('canton-08-top', 'Straight from end to end', 'Recto de punta a punta')
    ]
  },
  {
    id: 'brooks',
    cover: 1,
    name: 'Town Street Medians',
    nameEs: 'Medianas en calles',
    place: 'Brooks, Georgia',
    en: 'Raised concrete medians, poured and colored in the middle of town.',
    es: 'Medianas de concreto, vaciadas y con color, en el centro del pueblo.',
    items: [
      img('brooks-01-truck', 'Truck on site', 'Camión en la obra'),
      img('brooks-03-pour', 'Pouring the median', 'Vaciando la mediana'),
      img('brooks-02-finishing', 'Finishing the edge', 'Terminando el borde'),
      img('brooks-04-color', 'Color on fresh concrete', 'Color sobre concreto fresco')
    ]
  },
  {
    id: 'norcross',
    cover: 2,
    name: 'Street Pavers and Concrete',
    nameEs: 'Adoquín y concreto en calles',
    place: 'Norcross, Georgia',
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
    id: 'ross',
    cover: 2,
    name: 'Ross Dress for Less',
    place: 'Jonesboro, Georgia',
    en: 'An empty commercial space turned into a store: slab sections, bollards and formed walls.',
    es: 'Un local vacío convertido en tienda: tramos de losa, bolardos y muros formados.',
    items: [
      img('ross-01-storefront', 'The building before', 'El edificio antes'),
      img('ross-02-forms', 'Wall forms', 'Formaletas del muro'),
      img('ross-03-bollards', 'Row of bollards', 'Fila de bolardos'),
      img('ross-04-footings', 'Set in concrete', 'Fijos en concreto'),
      img('ross-05-bollard', 'New bollard', 'Bolardo nuevo'),
      img('ross-06-slab', 'Slab section', 'Tramo de losa')
    ]
  },
  {
    id: 'ruralking',
    cover: 2,
    name: 'Rural King',
    place: 'Brunswick, Georgia',
    en: 'Demolition and concrete leveling inside a large store, floor section by floor section.',
    es: 'Demolición y nivelación de concreto dentro de una tienda grande, tramo por tramo.',
    items: [
      img('ruralking-01-opened', 'Floor opened', 'Piso abierto'),
      img('ruralking-02-corner', 'Old floor out', 'Piso viejo retirado'),
      img('ruralking-03-poured', 'New section poured', 'Tramo nuevo vaciado'),
      img('ruralking-04-patch', 'Leveled with the floor', 'Nivelado con el piso'),
      img('ruralking-05-warehouse', 'Finished sections', 'Tramos terminados'),
      img('ruralking-06-doorway', 'Doorway leveled', 'Paso de puerta nivelado'),
      img('ruralking-07-new-corner', 'New corner slab', 'Losa nueva en la esquina'),
      img('ruralking-08-debris', 'Concrete hauled out', 'Concreto retirado')
    ]
  },
  {
    id: 'suwanee',
    cover: 2,
    name: 'Park Path and Stairs',
    nameEs: 'Sendero y escaleras del parque',
    place: 'Suwanee, Georgia',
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
    id: 'mavis-dothan',
    cover: 2,
    name: 'Mavis Tire Dothan',
    place: 'Dothan, Alabama',
    en: 'Grading, base and asphalt paving for a new tire and service center.',
    es: 'Nivelación, base y asfalto para un nuevo centro de llantas y servicio.',
    items: [
      img('mavis-dothan-01-base', 'Base in place', 'Base lista'),
      img('mavis-dothan-02-grading', 'Drive before paving', 'Entrada antes de pavimentar'),
      img('mavis-dothan-03-lot', 'Asphalt in place', 'Asfalto colocado'),
      img('mavis-dothan-04-drive', 'Side drive and curb', 'Entrada lateral y bordillo'),
      img('mavis-dothan-05-roller', 'Compacting the surface', 'Compactando la superficie'),
      img('mavis-dothan-06-shade', 'Ready for asphalt', 'Listo para el asfalto')
    ]
  },
  {
    id: 'cobb',
    cover: 2,
    name: 'Creek Wall',
    nameEs: 'Muro del arroyo',
    place: 'Cobb County, Georgia',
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
    id: 'covington',
    cover: 2,
    name: 'Concrete Steps and Ramp',
    nameEs: 'Escalones y rampa de concreto',
    place: 'Covington, Georgia',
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
    id: 'tyrone',
    cover: 2,
    name: 'Gabion Wall',
    nameEs: 'Muro de gaviones',
    place: 'Tyrone, Georgia',
    en: 'Stone-filled wire baskets, stacked in steps to hold the slope.',
    es: 'Canastas de malla rellenas de piedra, apiladas en escalones para sostener la ladera.',
    items: [
      img('tyrone-01-stone', 'Stone delivered', 'Piedra en la obra'),
      img('tyrone-02-basket', 'Wire basket', 'Canasta de malla'),
      img('tyrone-03-wall', 'Stacked in steps', 'Apilado en escalones'),
      img('tyrone-04-gravel', 'Gravel at the slope', 'Grava junto a la ladera'),
      img('tyrone-05-crew', 'Crew at the cut', 'Equipo en el corte')
    ]
  },
  {
    id: 'charlotte',
    cover: 2,
    name: 'Retaining Wall',
    nameEs: 'Muro de contención',
    place: 'Charlotte, North Carolina',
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
    id: 'mavis-florence',
    cover: 2,
    name: 'Mavis Tire Florence',
    place: 'Florence, South Carolina',
    en: 'Sidewalks, curbs and slabs, formed and poured around a new building.',
    es: 'Aceras, bordillos y losas, formados y vaciados alrededor de un edificio nuevo.',
    items: [
      img('mavis-florence-01-gutter', 'Curb and gutter', 'Bordillo y cuneta'),
      img('mavis-florence-02-curve', 'Curved curb', 'Bordillo curvo'),
      img('mavis-florence-03-curb', 'Curb around the building', 'Bordillo junto al edificio'),
      img('mavis-florence-04-sidewalk', 'New sidewalk', 'Acera nueva'),
      img('mavis-florence-05-corner', 'Corner sidewalk', 'Acera en la esquina'),
      img('mavis-florence-06-slab', 'Slab for the enclosure', 'Losa del cuarto de servicio')
    ]
  },
  {
    id: 'brew-milledgeville',
    cover: 2,
    name: '7 Brew Milledgeville',
    place: 'Milledgeville, Georgia',
    en: 'Demolition of the old pavement, then formed and poured slabs for a new coffee shop.',
    es: 'Demolición del pavimento viejo y losas nuevas, formadas y vaciadas, para una cafetería.',
    items: [
      img('brew-milledgeville-01-rubble', 'Old concrete out', 'Concreto viejo retirado'),
      img('brew-milledgeville-02-truck', 'Pour day', 'Día de vaciado'),
      img('brew-milledgeville-03-slab', 'Building slab', 'Losa del edificio'),
      img('brew-milledgeville-04-two-slabs', 'Two slabs, one pour', 'Dos losas, un vaciado'),
      img('brew-milledgeville-05-anchors', 'Anchor bolts in place', 'Pernos de anclaje'),
      img('brew-milledgeville-06-demolition', 'Site before the pour', 'Terreno antes del vaciado')
    ]
  },
  {
    id: 'brew-sharpsburg',
    cover: 2,
    name: '7 Brew Sharpsburg',
    place: 'Sharpsburg, Georgia',
    en: 'Site work, framing, a new asphalt turning lane and a finished dumpster enclosure.',
    es: 'Terreno, estructura de madera, un carril de giro nuevo en asfalto y el cuarto de basura terminado.',
    items: [
      img('brew-sharpsburg-01-site', 'Site graded', 'Terreno nivelado'),
      img('brew-sharpsburg-02-framing', 'Framing starts', 'Empieza la estructura'),
      img('brew-sharpsburg-03-lane', 'New turning lane', 'Carril de giro nuevo'),
      img('brew-sharpsburg-04-striping', 'Asphalt and striping', 'Asfalto y rayado'),
      img('brew-sharpsburg-05-enclosure', 'Dumpster enclosure', 'Cuarto de basura'),
      img('brew-sharpsburg-06-snow', 'Framing in the snow', 'Estructura bajo la nieve')
    ]
  },
  {
    id: 'wellsfargo',
    cover: 1,
    name: 'Wells Fargo',
    place: 'Brunswick, Georgia',
    en: 'A new asphalt parking lot with fresh striping, ready before opening day.',
    es: 'Un estacionamiento nuevo de asfalto con rayado, listo antes de la apertura.',
    items: [
      img('wellsfargo-01-lot', 'New asphalt', 'Asfalto nuevo'),
      img('wellsfargo-03-branch', 'Lot at the branch', 'Frente a la sucursal'),
      img('wellsfargo-02-spaces', 'Parking spaces', 'Espacios marcados')
    ]
  },
  {
    id: 'stives',
    cover: 2,
    name: 'St. Ives Golf Cart Path',
    nameEs: 'Sendero de golf St. Ives',
    place: 'Johns Creek, Georgia',
    en: 'A worn cart path taken out and poured again in concrete, under the trees.',
    es: 'Un sendero gastado, retirado y vaciado de nuevo en concreto, bajo los árboles.',
    items: [
      img('stives-01-before', 'Old path', 'Sendero viejo'),
      img('stives-02-demolition', 'Taking it out', 'Retirando el concreto'),
      img('stives-03-path', 'Finished path', 'Sendero terminado'),
      img('stives-04-shade', 'Under the trees', 'Bajo los árboles'),
      img('stives-05-curve', 'Curve in concrete', 'Curva en concreto'),
      img('stives-06-pour', 'Fresh pour', 'Concreto fresco')
    ]
  },
  {
    id: 'sandysprings',
    cover: 1,
    name: 'Steel Beam Repair',
    nameEs: 'Reparación de viga',
    place: 'Sandy Springs, Georgia',
    en: 'A careful repair of the metal beams under a raised walkway, next to a glass building.',
    es: 'Reparación cuidadosa de las vigas metálicas de una pasarela, junto a un edificio de vidrio.',
    items: [
      img('sandysprings-01-deck', 'Deck opened', 'Piso abierto'),
      img('sandysprings-03-building', 'The building', 'El edificio'),
      img('sandysprings-02-access', 'Scaffold below', 'Andamio debajo'),
      img('sandysprings-04-beam', 'Beam exposed', 'Viga expuesta')
    ]
  },
  {
    id: 'mavis-sc',
    cover: 2,
    name: 'Mavis Tire South Carolina',
    nameEs: 'Mavis Tire Carolina del Sur',
    place: 'South Carolina',
    en: 'Curbs, stone base and grading, ready for the asphalt.',
    es: 'Bordillos, base de piedra y nivelación, listos para el asfalto.',
    items: [
      img('mavis-sc-01-base', 'Stone base going in', 'Colocando la base'),
      img('mavis-sc-02-crew', 'Curb and compaction', 'Bordillo y compactación'),
      img('mavis-sc-03-bays', 'Base up to the bays', 'Base hasta las puertas'),
      img('mavis-sc-04-drive', 'Entrance drive', 'Entrada'),
      img('mavis-sc-05-trucks', 'Trucks on site', 'Camiones en la obra'),
      img('mavis-sc-06-evening', 'Ready for asphalt', 'Listo para el asfalto')
    ]
  },
  {
    id: 'sebring',
    cover: 2,
    name: 'Storefront Demolition',
    nameEs: 'Demolición de fachada',
    place: 'Sebring, Florida',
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
  {
    id: 'site',
    photo: 'peachtree-10-skid-steer',
    en: ['Site prep and grading', 'Excavation, trenching, shaping and loading out soil.'],
    es: ['Preparación y nivelación', 'Excavación, zanjas, nivelación y retiro de tierra.']
  },
  {
    id: 'concrete',
    photo: 'peachtree-03-formwork',
    en: ['Concrete', 'Footings, formed walls, slabs and curbs, straight or curved.'],
    es: ['Concreto', 'Zapatas, muros, losas y bordillos, rectos o curvos.']
  },
  {
    id: 'pavers',
    photo: 'lawrenceville-10-cleanup',
    en: ['Brick pavers', 'Herringbone fields, soldier borders and circles, cut to fit.'],
    es: ['Adoquín de ladrillo', 'Espina de pez, bordes y círculos, cortados a la medida.']
  },
  {
    id: 'stone',
    photo: 'lawrenceville-11-wall',
    en: ['Stone walls', 'Seat walls and block walls with a natural stone face.'],
    es: ['Muros de piedra', 'Muros bajos y muros de bloque con cara de piedra natural.']
  },
  {
    id: 'walks',
    photo: 'peachtree-08-sidewalk',
    en: ['Walkways and trails', 'Sidewalks and paths, from the first form board to the finished edge.'],
    es: ['Aceras y senderos', 'Aceras y caminos, desde la primera formaleta hasta el borde final.']
  },
  {
    id: 'foundations',
    photo: 'athens-01-doorway',
    en: ['Foundations and framing', 'Foundation walls, openings, insulation and wood framing.'],
    es: ['Cimientos y estructura', 'Muros de cimentación, aberturas, aislamiento y estructura de madera.']
  }
];
