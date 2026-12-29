import type { PaymentOption } from '../types/rates';

export interface PaymentMethodInfo {
  summary: string;
  currencySource: string;
  howItWorks: string[];
  highlights: string[];
  tip: string;
  officialUrl?: string;
  officialLabel?: string;
}

const PAYMENT_INFO_BY_ID: Record<string, PaymentMethodInfo> = {
  // --- Argentina Pix Wallets ---
  cocos: {
    summary:
      'Cocos Capital te permite pagar en Brasil escaneando cualquier QR o usando una clave Pix desde la app, sin sumar impuestos del dólar tarjeta.',
    currencySource: 'Pesos argentinos, dólares o saldos invertidos en FCI',
    howItWorks: [
      'Abrís la app de Cocos, fondeás en pesos o dólares y entrás a la sección de pagos Pix.',
      'Escaneás el código QR del comercio brasileño o pegás la clave Pix.',
      'Confirmás la operación viendo el importe exacto antes de pagar.',
    ],
    highlights: [
      'Tu dinero puede seguir rindiendo en fondos comunes de inversión hasta el momento exacto del pago.',
      'Evita recargos e impuestos de tarjetas bancarias tradicionales.',
    ],
    tip: 'Compará si te conviene pagar con QR Pix o con la tarjeta Real Cocos, ya que ambos suelen variar según el día.',
    officialUrl: 'https://cocos.capital/',
    officialLabel: 'Sitio oficial de Cocos Capital',
  },
  real_cocos_card: {
    summary:
      'Es la modalidad para pagar en comercios de Brasil apoyando la tarjeta física o virtual de Cocos (Mastercard) con fondos vinculados al dólar oficial.',
    currencySource: 'Dólares oficiales / saldo en tu cuenta Cocos',
    howItWorks: [
      'Cargás saldo en Cocos y habilitás tu tarjeta física o virtual antes de viajar.',
      'Pagás en el posnet brasileño mediante contactless o chip, siempre eligiendo moneda local (R$).',
      'La conversión se liquida sin los impuestos del dólar tarjeta.',
    ],
    highlights: [
      'Suele ubicarse entre las opciones más baratas para gastos presenciales en Brasil.',
      'No depende de que el local tenga QR Pix disponible.',
    ],
    tip: 'En la maquininha del comercio elegí siempre cobrar en reales (BRL) para evitar conversiones desfavorables.',
    officialUrl: 'https://cocos.capital/',
    officialLabel: 'Sitio oficial de Cocos Capital',
  },
  dolarapp: {
    summary:
      'ARQ (anteriormente DolarApp) ofrece pagos instantáneos por Pix desde tu cuenta digital sin cobrar comisión fija por cada operación.',
    currencySource: 'Dólares digitales (USDC), euros u otras monedas compatibles',
    howItWorks: [
      'Ingresás saldo en tu cuenta ARQ desde tu app habitual.',
      'Elegís la opción Pix para escanear un QR o pegar un código "copia e cola".',
      'La conversión a reales se muestra en pantalla y se acredita al instante.',
    ],
    highlights: [
      'No suma cargos fijos extra por transacción Pix; el costo está incluido en el tipo de cambio.',
      'Evita las percepciones del dólar tarjeta.',
    ],
    tip: 'Antes de confirmar, revisá siempre el nombre del destinatario porque los pagos Pix no se pueden revertir.',
    officialUrl: 'https://www.arqfinance.com/',
    officialLabel: 'Sitio oficial de ARQ (DolarApp)',
  },
  satoshitango: {
    summary:
      'SatoshiTango es una plataforma cripto argentina que integra pagos con QR Pix en Brasil usando tu saldo en pesos o criptomonedas.',
    currencySource: 'Pesos argentinos o criptomonedas (como USDT)',
    howItWorks: [
      'Fondeás tu cuenta de SatoshiTango y verificás tu identidad antes del viaje.',
      'Desde la app escaneás el QR Pix o ingresás la clave del comercio en Brasil.',
      'La cotización se fija en el momento y el negocio recibe reales al instante.',
    ],
    highlights: [
      'No necesitás cuenta bancaria brasileña ni CPF para pagar.',
      'Permite elegir si preferís gastar pesos o stablecoins.',
    ],
    tip: 'Revisá el total en reales en la pantalla de tu celular antes de apretar confirmar.',
    officialUrl: 'https://www.satoshitango.com/',
    officialLabel: 'Sitio oficial de SatoshiTango',
  },
  global66: {
    summary:
      'Global66 permite pagar consumos en Brasil escaneando códigos QR Pix directamente desde su Cuenta Global, con conversión en el acto.',
    currencySource: 'Saldo de tu Cuenta Global en Global66',
    howItWorks: [
      'Creás tu cuenta y cargás saldo antes de salir de viaje.',
      'En Brasil elegís la función Pix dentro de la app y escaneás el código QR del local.',
      'Confirmás el pago luego de ver el tipo de cambio y el descuento exacto.',
    ],
    highlights: [
      'Ofrece seguro médico de viaje sin costo (sujeto a plan Pro, campañas vigentes o enlaces promocionales).',
      'Ideal para combinar Pix con pagos internacionales en un mismo lugar.',
    ],
    tip: 'Si te interesa el seguro de viaje, revisá en tu perfil los requisitos y fechas de activación del Plan Pro antes de viajar.',
    officialUrl: 'https://www.global66.com/',
    officialLabel: 'Sitio oficial de Global66',
  },
  mercadopago: {
    summary:
      'Mercado Pago permite escanear códigos QR Pix o ingresar una clave Pix en Brasil usando directamente los pesos que ya tenés en tu cuenta.',
    currencySource: 'Pesos argentinos disponibles en tu cuenta',
    howItWorks: [
      'Abrís la app de Mercado Pago que ya usás en Argentina.',
      'Escaneás el QR Pix del comercio brasileño o pegás su clave Pix.',
      'Confirmás viendo el monto en reales y el equivalente exacto en pesos.',
    ],
    highlights: [
      'Muy práctica si no querés abrir otra billetera ni mover plata de cuenta.',
      'No aplica las percepciones del dólar tarjeta tradicional.',
    ],
    tip: 'Como su tipo de cambio suele ser intermedio, conviene comparar antes si el gasto es grande.',
    officialUrl: 'https://www.mercadopago.com.ar/',
    officialLabel: 'Sitio oficial de Mercado Pago',
  },
  ripiopix: {
    summary:
      'Ripio permite pagar con Pix en comercios brasileños tanto desde tu saldo en pesos como desde criptomonedas disponibles en la plataforma.',
    currencySource: 'Pesos argentinos o criptomonedas / stablecoins',
    howItWorks: [
      'Cargás pesos o cripto en tu cuenta de Ripio.',
      'Seleccionás la opción Pix en la app para escanear el QR o ingresar una clave.',
      'Verificás el cambio aplicado y confirmás la transferencia instantánea.',
    ],
    highlights: [
      'Según promociones vigentes, puede incluir cashback en criptomonedas (como Bitcoin) en pagos con Pix.',
      'Útil para aprovechar saldos cripto sin pasarlos antes a pesos.',
    ],
    tip: 'Chequeá en la sección de promociones de la app si el reintegro está activo y qué tope aplica hoy.',
    officialUrl: 'https://www.ripio.com/',
    officialLabel: 'Sitio oficial de Ripio',
  },
  wayni: {
    summary:
      'Wayni Móvil integra pagos con Pix en Brasil y destaca por ofrecer financiación en cuotas para sus usuarios con membresía.',
    currencySource: 'Pesos argentinos (débito o cuotas según plan)',
    howItWorks: [
      'Descargás Wayni y validás tu cuenta antes de viajar.',
      'Escaneás el QR Pix en el comercio brasileño desde la app.',
      'Elegís el pago y, si tenés Wayni+, podés optar por financiar en 1 a 3 cuotas.',
    ],
    highlights: [
      'Diferencial único: posibilidad de financiar pagos Pix en cuotas a través de Wayni+.',
      'Evita efectivo y recargos de tarjeta internacional tradicional.',
    ],
    tip: 'Si usás cuotas, revisá siempre el costo financiero total y el vencimiento en tu resumen.',
    officialUrl: 'https://www.waynimovil.com/',
    officialLabel: 'Sitio oficial de Wayni Móvil',
  },
  caipi: {
    summary:
      'Caipi es una billetera pensada específicamente para el corredor Argentina-Brasil que permite pagar con Pix de forma instantánea.',
    currencySource: 'Pesos argentinos, dólares digitales o reales',
    howItWorks: [
      'Te registrás en Caipi y cargás saldo antes o durante tu viaje.',
      'En el comercio escaneás el código QR Pix o ingresás la clave de cobro.',
      'Confirmás el importe y el comercio recibe reales al momento.',
    ],
    highlights: [
      'Diseñada puntualmente para pagos turísticos y comerciales entre ambos países.',
      'Sin necesidad de abrir una cuenta bancaria local en Brasil.',
    ],
    tip: 'Al ser una app especializada en Brasil, suele actualizar su cotización rápidamente durante el día.',
    officialUrl: 'https://caipi.app/',
    officialLabel: 'Sitio oficial de Caipi',
  },
  personalpay: {
    summary:
      'Personal Pay ofrece acceso directo a pagos con QR Pix en Brasil desde la pantalla inicial de la app, debitando desde tu saldo en pesos.',
    currencySource: 'Pesos argentinos disponibles en tu billetera',
    howItWorks: [
      'Actualizás la app, aceptás los términos internacionales y activás la ubicación.',
      'Tocás el acceso de Pix en Brasil y escaneás el QR del comercio.',
      'Revisás la conversión exacta a pesos y confirmás el pago.',
    ],
    highlights: [
      'Cómoda si ya usás Personal Pay para gastos diarios en Argentina.',
      'Solo funciona para pagar compras (no permite recibir dinero desde Brasil).',
    ],
    tip: 'Asegurate de activar el permiso de ubicación en el celular antes de salir a pagar.',
    officialUrl: 'https://www.personal.com.ar/personal-pay',
    officialLabel: 'Sitio oficial de Personal Pay',
  },
  fiwind: {
    summary:
      'Fiwind te deja pagar con QR Pix en Brasil usando pesos o criptomonedas, y también recibir pagos desde Brasil convertidos al instante.',
    currencySource: 'Pesos argentinos o criptomonedas (USDT, USDC, etc.)',
    howItWorks: [
      'Fondeás Fiwind con pesos por transferencia o con cripto.',
      'Ingresás a la sección Pix y escaneás el QR o escribís la clave del vendedor.',
      'Elegís con qué moneda de tu balance pagar y confirmás.',
    ],
    highlights: [
      'Permite elegir fácilmente la moneda de origen antes de cada pago.',
      'También sirve para generar cobros Pix si trabajás con clientes de Brasil.',
    ],
    tip: 'En vacaciones, revisá si te rinde más fondear directo en pesos o pasar primero por USDT.',
    officialUrl: 'https://www.fiwind.io/',
    officialLabel: 'Sitio oficial de Fiwind',
  },
  decrypto: {
    summary:
      'Decrypto conecta tus saldos en pesos o criptomonedas con la red Pix de Brasil para pagar sin efectivo y con acreditación inmediata.',
    currencySource: 'Pesos argentinos o criptomonedas',
    howItWorks: [
      'Creás y verificás tu cuenta en Decrypto antes del viaje.',
      'Escaneás el código QR Pix o copiás la clave del comercio brasileño.',
      'Confirmás el monto en reales y se descuenta de tu balance.',
    ],
    highlights: [
      'Sin necesidad de cuenta bancaria brasileña ni trámites de CPF.',
      'Ahorro frente al dólar tarjeta bancario tradicional.',
    ],
    tip: 'Verificá siempre la cotización final en pesos antes de aprobar la transferencia.',
    officialUrl: 'https://www.decrypto.la/',
    officialLabel: 'Sitio oficial de Decrypto',
  },
  belo: {
    summary:
      'Belo es una de las billeteras cripto más usadas para pagar con Pix en Brasil, aceptando tanto pesos como dólares digitales o BTC.',
    currencySource: 'Pesos argentinos o criptomonedas (USDT, USDC, BTC, etc.)',
    howItWorks: [
      'Preguntás en el comercio "¿Aceita Pix?" y abrís la opción Pix en Belo.',
      'Escaneás el código QR o pegás la clave (CPF, teléfono, correo o clave aleatoria).',
      'Elegís la moneda de tu balance y confirmás el envío.',
    ],
    highlights: [
      'Muy simple de usar y ampliamente probada por viajeros argentinos.',
      'También permite recibir dinero por Pix acreditándolo en tu cuenta.',
    ],
    tip: 'Su precio real puede variar bastante entre semana y fin de semana por el spread: mirá la cotización antes de pagar.',
    officialUrl: 'https://www.belo.app/',
    officialLabel: 'Sitio oficial de Belo',
  },
  prex: {
    summary:
      'Prex habilita pagos con Pix Brasil desde su espacio internacional, priorizando tus dólares en cuenta o debitando en pesos.',
    currencySource: 'Dólares en cuenta Prex (prioridad) o pesos argentinos',
    howItWorks: [
      'Entrás al espacio internacional de la app y activás "Pix Brasil" por única vez.',
      'Escaneás el código QR o ingresás la clave Pix del local.',
      'La app toma primero tus dólares (si tenés) y luego pesos, mostrando el total.',
    ],
    highlights: [
      'Muy cómoda para quienes ya usan Prex en viajes por Argentina y Uruguay.',
      'Evita el uso de efectivo y los recargos de tarjetas tradicionales.',
    ],
    tip: 'Activá la función antes de llegar a la playa para no perder tiempo con señal débil.',
    officialUrl: 'https://www.prexcard.com.ar/',
    officialLabel: 'Sitio oficial de Prex',
  },
  lemon: {
    summary:
      'Lemon Cash permite pagar con Pix en Brasil escaneando códigos QR o ingresando claves con tus pesos o dólares cripto (USDT).',
    currencySource: 'Pesos argentinos o dólares cripto (USDT)',
    howItWorks: [
      'Ingresás a la sección Pix dentro de la app de Lemon.',
      'Escaneás el QR o ingresás clave aleatoria, correo o CPF/CNPJ.',
      'Revisás la conversión exacta en reales y confirmás el pago.',
    ],
    highlights: [
      'Ideal si ya ahorrás en USDT dentro de Lemon.',
      'Acreditación instantánea para el comercio sin efectivo.',
    ],
    tip: 'Compará si ese día te conviene debitar en pesos o desde USDT antes de pagar.',
    officialUrl: 'https://lemon.me/',
    officialLabel: 'Sitio oficial de Lemon',
  },
  astropay: {
    summary:
      'AstroPay funciona como una billetera global multidivisa que integra pagos Pix en Brasil directamente desde tu saldo disponible.',
    currencySource: 'Saldo en pesos o moneda internacional dentro de AstroPay',
    howItWorks: [
      'Cargás saldo en tu cuenta multidivisa de AstroPay.',
      'Elegís Pix, escaneás el QR del comercio o ingresás la clave.',
      'Confirmás la operación viendo el importe convertido a reales.',
    ],
    highlights: [
      'Sirve también para administrar distintas monedas en viajes por otros países.',
      'Operación rápida sin necesidad de cuenta bancaria brasileña.',
    ],
    tip: 'Controlá el tipo de cambio final en pantalla, ya que el spread puede ser más alto que en otras apps.',
    officialUrl: 'https://www.astropay.com/',
    officialLabel: 'Sitio oficial de AstroPay',
  },
  brubank: {
    summary:
      'Brubank permite pagar con Pix en Brasil debitando directamente desde tu caja de ahorro en dólares, sin necesidad de aviso de viaje.',
    currencySource: 'Dólares de tu caja de ahorro en USD en Brubank',
    howItWorks: [
      'Tenés dólares disponibles en tu cuenta USD de Brubank y activás la ubicación.',
      'Al estar en Brasil aparece el botón "Pago Pix" en la pantalla principal.',
      'Escaneás el QR o ingresás la clave y ves cuánto se descuenta en dólares.',
    ],
    highlights: [
      'Suele ser de las más económicas cuando ya compraste dólares oficiales o MEP.',
      'No hace falta dar aviso de viaje para usar Pix.',
    ],
    tip: 'Llevá los dólares comprados antes de viajar para no depender del horario del mercado.',
    officialUrl: 'https://www.brubank.com/',
    officialLabel: 'Sitio oficial de Brubank',
  },
  takenos: {
    summary:
      'Takenos es una billetera pensada para viajeros y freelancers que permite pagar con Pix en Brasil usando saldos en dólares digitales.',
    currencySource: 'Dólares digitales (USD/USDC/USDT) en Takenos',
    howItWorks: [
      'Acreditás dólares o cobros del exterior en tu balance de Takenos.',
      'Desde la app escaneás cualquier QR Pix o ingresás la clave del vendedor.',
      'Se convierte automáticamente a reales sin requerir cuenta bancaria en Brasil.',
    ],
    highlights: [
      'Muy práctica para quienes cobran servicios del exterior en dólares.',
      'Incluye soporte para pagar consumos locales al instante.',
    ],
    tip: 'Si ya tenés saldo en USD en Takenos, evitás conversiones intermedias a pesos.',
    officialUrl: 'https://www.takenos.com/',
    officialLabel: 'Sitio oficial de Takenos',
  },
  wallbit: {
    summary:
      'Wallbit ofrece cuentas en dólares estadounidenses y suma pagos mediante Pix en Brasil para extranjeros sin CPF ni banco local.',
    currencySource: 'Dólares en tu cuenta Wallbit',
    howItWorks: [
      'Fondeás tu cuenta en dólares en Wallbit.',
      'Usás la función Pix dentro de la app escaneando el código QR del comercio.',
      'El sistema convierte tus dólares a reales de forma inmediata.',
    ],
    highlights: [
      'Orientada especialmente a trabajadores remotos con ingresos en USD.',
      'Evita comisiones abusivas y recargos locales.',
    ],
    tip: 'Verificá siempre la cotización USD/BRL que muestra la app antes de confirmar.',
    officialUrl: 'https://wallbit.io/',
    officialLabel: 'Sitio oficial de Wallbit',
  },
  peanutpix: {
    summary:
      'Peanut es una billetera digital orientada a dólares digitales y cripto que simplifica pagos con Pix en Brasil desde el celular.',
    currencySource: 'Dólares digitales / stablecoins en Peanut',
    howItWorks: [
      'Cargás saldo en dólares digitales en tu cuenta de Peanut.',
      'Seleccionás pagar con Pix y escaneás el código QR o pegás la clave.',
      'Confirmás el importe y el comercio recibe reales al instante.',
    ],
    highlights: [
      'Pensada para reducir intermediación e impuestos como el IOF brasileño.',
      'Rápida para operar sin cuenta local.',
    ],
    tip: 'Comprobá que el comercio esté cobrando en reales (BRL) exactos antes de aprobar.',
    officialUrl: 'https://peanut.me/',
    officialLabel: 'Sitio oficial de Peanut',
  },
  uala: {
    summary:
      'Ualá permite pagar en Brasil con Pix debitando directamente desde tu saldo en pesos argentinos, sin aplicar percepciones del 30%.',
    currencySource: 'Pesos argentinos en tu caja de ahorro Ualá',
    howItWorks: [
      'Abrís la app de Ualá y elegís la opción de pagos con Pix en el exterior.',
      'Escaneás el código QR del comercio o ingresás la clave Pix.',
      'Revisás la cotización mostrada en pantalla y confirmás el pago.',
    ],
    highlights: [
      'Como no publica cotización por API abierta, podés tocar "Ajustar" en esta lista con el valor exacto de tu app.',
      'Acreditación instantánea usando pesos habituales.',
    ],
    tip: 'Cuando estés por comprar, mirá cuánto te muestra Ualá por 1 real y cargalo en "Ajustar" para compararla al instante.',
    officialUrl: 'https://www.uala.com.ar/',
    officialLabel: 'Sitio oficial de Ualá',
  },

  // --- Argentina Cards, Banks & Cash ---
  banco_credicoop: {
    summary:
      'Permite abonar tus consumos en Brasil utilizando dólares propios de tu Caja de Ahorro en USD en Banco Credicoop, evitando pagar recargos en pesos.',
    currencySource: 'Caja de ahorro en dólares (USD) en Banco Credicoop',
    howItWorks: [
      'Realizás la compra con tu tarjeta de débito vinculada a tu cuenta en USD o con tarjeta de crédito.',
      'En el caso de crédito, frenás el débito automático (Stop Debit) si corresponde y pagás la parte en dólares con tus USD en cuenta.',
      'Las percepciones en pesos sobre esos consumos en dólares no se pagan o se ajustan en el resumen.',
    ],
    highlights: [
      'Requiere tener caja de ahorro en dólares abierta y con saldo suficiente.',
      'La cotización mostrada es estimada: podés tocar "Ajustar" según lo que te liquida el banco.',
    ],
    tip: 'Revisá en la Banca Internet de Credicoop qué cuenta está asociada a tu tarjeta de débito antes de viajar.',
    officialUrl: 'https://www.bancocredicoop.coop/',
    officialLabel: 'Sitio oficial de Banco Credicoop',
  },
  debit_usd: {
    summary:
      'Pagás en el posnet con tu tarjeta de débito bancaria descontando directamente de tu caja de ahorro en dólares (comprados al oficial o MEP).',
    currencySource: 'Dólares depositados en tu caja de ahorro en USD',
    howItWorks: [
      'Antes de viajar configurás en tu home banking que los consumos en el exterior se debiten de tu caja en dólares.',
      'Apoyás la tarjeta en la maquininha brasileña y elegís siempre pagar en reales (BRL).',
      'El banco descuenta el equivalente exacto en dólares sin cobrar impuestos en pesos.',
    ],
    highlights: [
      'Suele ser la alternativa más barata de toda la lista si ya tenés dólares en el banco.',
      'No exige recordar fechas de vencimiento ni hacer Stop Debit.',
    ],
    tip: 'Hacé el cambio de cuenta preferida al menos 24 horas antes de viajar y probá con una compra chica primero.',
  },
  credit_mep: {
    summary:
      'Pagás todo con tarjeta de crédito en Brasil y, entre el cierre y el vencimiento del resumen, cancelás la parte en dólares usando dólares MEP.',
    currencySource: 'Dólares MEP o saldo en caja de ahorro en USD',
    howItWorks: [
      'Comprás en Brasil con tu tarjeta de crédito eligiendo siempre moneda local (R$).',
      'Entre el cierre y el vencimiento hacés Stop Debit si tenés débito automático en pesos.',
      'Pagás el saldo en dólares con tus USD y solo abonás en pesos los consumos locales.',
    ],
    highlights: [
      'Muy conveniente porque te permite sumar millas/puntos y diferir el pago hasta el cierre.',
      'Evita el recargo del dólar tarjeta si pagás correctamente los dólares antes del vencimiento.',
    ],
    tip: 'Si tenés débito automático, recordá pausarlo antes del vencimiento para evitar que el banco cobre las percepciones en pesos.',
  },
  cash_exchange: {
    summary:
      'Consiste en llevar dólares billete físicos desde tu país y cambiarlos por reales en una casa de cambio (casa de câmbio) en Brasil.',
    currencySource: 'Dólares en efectivo (billetes en buen estado)',
    howItWorks: [
      'Llevás dólares físicos sin roturas, manchas ni sellos.',
      'Buscás una casa de cambio habilitada en el centro o shopping (suelen tener mejor precio que el aeropuerto).',
      'Cambiás solo lo que necesitás para efectivo diario y propinas.',
    ],
    highlights: [
      'Útil como respaldo para lugares sin posnet ni señal de celular.',
      'La cotización depende mucho del barrio y la casa de cambio: podés editarla con "Ajustar".',
    ],
    tip: 'Evitá cambiar grandes montos en aeropuertos, donde el spread suele ser bastante más alto.',
  },
  card_ars: {
    summary:
      'Es la opción más cara: pagar con tarjeta de crédito o débito dejando que el banco debite tus compras en pesos al dólar tarjeta con percepciones.',
    currencySource: 'Pesos argentinos (con recargos impositivos)',
    howItWorks: [
      'Pagás con tu tarjeta habitual y dejás que el resumen o el débito se cobre en pesos.',
      'El banco convierte los reales a dólares y luego a pesos al dólar oficial más percepciones vigentes.',
    ],
    highlights: [
      'La mostramos como referencia para que veas cuánto dinero ahorrás usando Pix o dólares propios.',
      'No requiere preparación previa, pero suele costar entre 20% y 30% más.',
    ],
    tip: 'Si usaste tarjeta de crédito por emergencia, todavía podés pagar ese saldo con dólares antes del vencimiento para bajar el costo.',
  },

  // --- International Options (UY, CL, CO, VE, GLOBAL) ---
  uy_prex_pix: {
    summary:
      'Prex Uruguay permite pagar con QR Pix en Brasil desde tu celular usando tus fondos sin depender de efectivo.',
    currencySource: 'Dólares o pesos uruguayos en Prex',
    howItWorks: [
      'Activás la opción Pix Brasil dentro de la app.',
      'Escaneás el QR o pegás la clave del comercio.',
      'Confirmás el monto en reales convertido al instante.',
    ],
    highlights: ['Sin efectivo y con acreditación inmediata.', 'Podés ajustar el valor manualmente si ves otro cambio en la app.'],
    tip: 'Verificá siempre la conversión final antes de confirmar la operación.',
    officialUrl: 'https://www.prexcard.com/',
    officialLabel: 'Sitio oficial de Prex',
  },
  uy_wise: {
    summary:
      'Wise y tarjetas de débito en USD aplican un tipo de cambio cercano al interbancario con comisiones reducidas.',
    currencySource: 'Dólares o saldo multidivisa',
    howItWorks: [
      'Cargás saldo en dólares o reales en tu tarjeta internacional.',
      'Pagás en el posnet eligiendo siempre moneda local (R$).',
    ],
    highlights: ['Spread bajo frente a bancos tradicionales.', 'Ideal para compras presenciales y hoteles.'],
    tip: 'Rechazá siempre la conversión automática a tu moneda local en la maquininha.',
    officialUrl: 'https://wise.com/',
    officialLabel: 'Sitio oficial de Wise',
  },
  cl_global66: {
    summary:
      'Global66 y Wise permiten convertir tu moneda a reales con tipo de cambio competitivo y comisiones transparentes.',
    currencySource: 'Saldo multidivisa en cuenta digital',
    howItWorks: [
      'Fondeás tu cuenta desde tu banco local.',
      'Pagás con tarjeta o QR Pix según disponibilidad en tu país.',
    ],
    highlights: ['Transparencia en el tipo de cambio antes de pagar.', 'Menor recargo que la mayoría de los bancos tradicionales.'],
    tip: 'En Global66 revisá si tu plan incluye beneficios extra como seguro de viaje.',
    officialUrl: 'https://www.global66.com/',
    officialLabel: 'Sitio oficial de Global66',
  },
  co_global66: {
    summary:
      'Global66 y Wise permiten pagar en Brasil evitando los recargos altos que suelen cobrar las tarjetas bancarias locales.',
    currencySource: 'Saldo en cuenta digital multidivisa',
    howItWorks: [
      'Fondeás tu cuenta antes de viajar.',
      'Pagás en reales (R$) con tarjeta o Pix según tu app.',
    ],
    highlights: ['Cambio cercano al interbancario.', 'Control inmediato de cada gasto desde el celular.'],
    tip: 'Elegí siempre cobrar en reales (BRL) en el terminal de pago.',
    officialUrl: 'https://www.global66.com/',
    officialLabel: 'Sitio oficial de Global66',
  },
  gl_wise: {
    summary:
      'Wise y Revolut ofrecen cuentas multidivisa con tipo de cambio interbancario y comisiones mínimas para pagar en Brasil.',
    currencySource: 'Saldo en USD, EUR o BRL',
    howItWorks: [
      'Convertís o mantenés saldo en tu cuenta multidivisa.',
      'Pagás con tarjeta contactless eligiendo siempre reales (R$).',
    ],
    highlights: ['Una de las opciones más baratas para viajeros internacionales.', 'Notificaciones instantáneas en moneda local.'],
    tip: 'Evitá cambiar grandes montos los fines de semana si tu plan cobra recargo extra.',
    officialUrl: 'https://wise.com/',
    officialLabel: 'Sitio oficial de Wise',
  },
};

export function getPaymentMethodInfo(option: PaymentOption): PaymentMethodInfo {
  const exact = PAYMENT_INFO_BY_ID[option.id];
  if (exact) return exact;

  if (option.category === 'pix_api' || option.category === 'pix_estimated') {
    return {
      summary: `${option.name} permite pagar en Brasil usando Pix, el sistema oficial de pagos instantáneos del Banco Central de Brasil.`,
      currencySource: 'Saldo disponible en tu billetera digital',
      howItWorks: [
        'Abrís la app y elegís la sección de pagos con Pix.',
        'Escaneás el código QR del comercio o ingresás su clave Pix.',
        'Revisás el total en reales y confirmás el pago al instante.',
      ],
      highlights: [
        'Aceptado en la mayoría de comercios, restaurantes y puestos en Brasil.',
        'Te evita cargar efectivo y suele mejorar el precio frente a tarjetas tradicionales.',
      ],
      tip: 'Verificá el nombre del destinatario y el importe en reales antes de confirmar.',
    };
  }

  if (option.category === 'cash') {
    return {
      summary:
        'Cambio de efectivo en casas de cambio habilitadas en Brasil para disponer de reales físicos durante tu viaje.',
      currencySource: 'Efectivo en moneda extranjera',
      howItWorks: [
        'Llevás billetes en buen estado y sin daños.',
        'Cambiás en una casa de cambio habilitada comparando el cartel del día.',
      ],
      highlights: ['Útil como respaldo cuando no hay señal o no aceptan tarjeta.'],
      tip: 'Evitá cambiar todo en el aeropuerto, donde la tasa suele ser menos conveniente.',
    };
  }

  return {
    summary: `${option.name} permite realizar pagos presenciales en Brasil convirtiendo el importe desde tu cuenta o tarjeta.`,
    currencySource: 'Tu cuenta bancaria o tarjeta internacional',
    howItWorks: [
      'Asegurate de habilitar tu tarjeta para uso internacional antes de viajar.',
      'Al pagar en la terminal brasileña, elegí siempre cobrar en reales (BRL).',
    ],
    highlights: [
      'Aceptación amplia en hoteles, supermercados y comercios formales.',
    ],
    tip: 'Rechazá siempre la conversión automática a tu moneda local en la maquininha.',
  };
}
