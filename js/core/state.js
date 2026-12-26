// =========================================================================
// 2. CATÁLOGOS DE SECTOR (MULTIEMPRESA), PROVEEDORES DE CRÉDITO, ROLES Y MOCK DATA
//    Arquitectura Multitenant: 1 sistema, N empresas con datos aislados
// =========================================================================
const SECTOR_CONFIGS = {
  tech: {
    id: 'tech',
    name: 'Celulares y Tecnología',
    icon: 'smartphone',
    primaryTab: 'Equipos (Celulares/Tech)',
    primarySingular: 'Equipo',
    primaryPlural: 'equipos',
    secondaryTab: 'Accesorios (Por Lote)',
    secondarySingular: 'Accesorio',
    secondaryPlural: 'accesorios',
    attr1Label: 'Color',
    attr2Label: 'Capacidad',
    idLabel: 'IMEI 1 / IMEI 2 / Serial',
    idShort: 'IMEI / Serial',
    idField1: 'IMEI 1 (Principal)',
    idField2: 'IMEI 2 (eSIM / Dual SIM)',
    idField3: 'Número de Serie (S/N)',
    hideIdNote: 'IMEI se guarda oculto en comprobante',
    placeholderSearch: 'Buscar modelo, código o IMEI...',
    rmaLabel: 'Garantías y Cambios',
  },
  computers: {
    id: 'computers',
    name: 'Computadores y Portátiles',
    icon: 'laptop',
    primaryTab: 'Equipos (PC / Portátiles)',
    primarySingular: 'Equipo',
    primaryPlural: 'equipos',
    secondaryTab: 'Periféricos (Por Lote)',
    secondarySingular: 'Periférico',
    secondaryPlural: 'periféricos',
    attr1Label: 'Color / Chasis',
    attr2Label: 'Specs (RAM / SSD)',
    idLabel: 'Serial / Service Tag / MAC',
    idShort: 'Serial / Tag',
    idField1: 'Número de Serie (S/N)',
    idField2: 'Service Tag / Part No.',
    idField3: 'Dirección MAC / Etiqueta',
    hideIdNote: 'Serial se guarda oculto en comprobante',
    placeholderSearch: 'Buscar portátil, marca o serial...',
    rmaLabel: 'Garantías y Soporte',
  },
  clothing: {
    id: 'clothing',
    name: 'Ropa y Moda',
    icon: 'shirt',
    primaryTab: 'Prendas Principales',
    primarySingular: 'Prenda',
    primaryPlural: 'prendas',
    secondaryTab: 'Complementos (Por Lote)',
    secondarySingular: 'Complemento',
    secondaryPlural: 'complementos',
    attr1Label: 'Color',
    attr2Label: 'Talla',
    idLabel: 'SKU / Lote / Etiqueta',
    idShort: 'SKU / Lote',
    idField1: 'Código de Barras / SKU',
    idField2: 'Lote de Producción',
    idField3: 'Referencia Interna',
    hideIdNote: 'Referencia interna guardada en sistema',
    placeholderSearch: 'Buscar prenda, talla, color o SKU...',
    rmaLabel: 'Cambios y Devoluciones',
  },
  shoes: {
    id: 'shoes',
    name: 'Calzado y Zapatos',
    icon: 'footprints',
    primaryTab: 'Calzado / Zapatos',
    primarySingular: 'Par',
    primaryPlural: 'pares',
    secondaryTab: 'Cuidado y Medias (Lote)',
    secondarySingular: 'Insumo',
    secondaryPlural: 'insumos',
    attr1Label: 'Color',
    attr2Label: 'Talla',
    idLabel: 'Serial Caja / Referencia',
    idShort: 'Serial / Ref.',
    idField1: 'Serial de Caja',
    idField2: 'Código EAN / Barras',
    idField3: 'Referencia Modelo',
    hideIdNote: 'Serial de caja guardado internamente',
    placeholderSearch: 'Buscar tenis, talla, color o ref...',
    rmaLabel: 'Cambios y Garantía',
  },
  general: {
    id: 'general',
    name: 'Comercio General',
    icon: 'store',
    primaryTab: 'Productos Principales',
    primarySingular: 'Producto',
    primaryPlural: 'productos',
    secondaryTab: 'Por Lote / Cantidad',
    secondarySingular: 'Insumo',
    secondaryPlural: 'insumos',
    attr1Label: 'Variante',
    attr2Label: 'Presentación',
    idLabel: 'Serial / Lote / SKU',
    idShort: 'Serial / SKU',
    idField1: 'Código Principal / Serial',
    idField2: 'Código Alterno',
    idField3: 'Referencia Interna',
    hideIdNote: 'Código interno guardado en sistema',
    placeholderSearch: 'Buscar producto, código o ref...',
    rmaLabel: 'Garantías y Cambios',
  }
};

const CREDIT_PROVIDERS = [
  { id: 'Addi', name: 'Addi', badgeCls: 'bg-sky-100 text-sky-800', desc: 'Financiación externa rápida en cuotas sin tarjeta' },
  { id: 'PayJoy', name: 'PayJoy', badgeCls: 'bg-emerald-100 text-emerald-800', desc: 'Financiación de equipos con aprobación por cédula' },
  { id: 'Sistecrédito', name: 'Sistecrédito', badgeCls: 'bg-indigo-100 text-indigo-800', desc: 'Línea de crédito comercial aliada' },
  { id: 'Crédito Propio', name: 'Crédito Propio', badgeCls: 'bg-brand-100 text-brand-700', desc: 'Cupo directo financiado por la propia tienda' },
  { id: 'Brilla / Otros', name: 'Brilla / Otros', badgeCls: 'bg-amber-100 text-amber-800', desc: 'Cupo de servicios públicos u otras entidades' },
];

const THEME_PRESETS = [
  { id: 'lavender-biche', name: 'Lavanda & Biche', primary: '#8B5CF6', primaryDark: '#7C3AED', accent: '#A3E635', accentDark: '#84CC16', accentSoft: '#ECFCCB', accentText: '#365314' },
  { id: 'ocean-mint', name: 'Océano & Menta', primary: '#0EA5E9', primaryDark: '#0284C7', accent: '#34D399', accentDark: '#10B981', accentSoft: '#D1FAE5', accentText: '#064E3B' },
  { id: 'rose-gold', name: 'Rosa Boutique & Dorado', primary: '#EC4899', primaryDark: '#DB2777', accent: '#FBBF24', accentDark: '#F59E0B', accentSoft: '#FEF3C7', accentText: '#78350F' },
  { id: 'emerald-lime', name: 'Esmeralda & Lima', primary: '#10B981', primaryDark: '#059669', accent: '#A3E635', accentDark: '#84CC16', accentSoft: '#ECFCCB', accentText: '#365314' },
  { id: 'slate-amber', name: 'Grafito & Ámbar', primary: '#475569', primaryDark: '#334155', accent: '#FBBF24', accentDark: '#F59E0B', accentSoft: '#FEF3C7', accentText: '#78350F' },
];

const PERMISSION_DEFS = [
  { key: 'verCostos', label: 'Ver Costos' },
  { key: 'anularFacturas', label: 'Anular Facturas' },
  { key: 'aprobarCreditos', label: 'Aprobar Créditos' },
  { key: 'editarPrecios', label: 'Editar Precios' },
  { key: 'enviarSMS', label: 'Enviar SMS' },
  { key: 'configurarEmpresa', label: 'Editar Empresa' },
  { key: 'gestionarEmpresas', label: 'Multiempresa / Sedes' },
];

const INITIAL_ROLES = [
  {
    id: 'ROLE-SUPER',
    name: 'Super Admin',
    desc: 'Control global multitenant: empresas principales, sedes, roles y usuarios.',
    system: true,
    permissions: { verCostos: true, anularFacturas: true, aprobarCreditos: true, editarPrecios: true, enviarSMS: true, configurarEmpresa: true, gestionarEmpresas: true }
  },
  {
    id: 'ROLE-ADMIN',
    name: 'Administrador',
    desc: 'Administra operaciones diarias, usuarios y sedes de su empresa principal.',
    system: true,
    permissions: { verCostos: true, anularFacturas: true, aprobarCreditos: true, editarPrecios: true, enviarSMS: true, configurarEmpresa: true, gestionarEmpresas: false }
  },
  {
    id: 'ROLE-SELLER',
    name: 'Vendedor',
    desc: 'Atención en POS, catálogo sin costos, clientes y garantías.',
    system: false,
    permissions: { verCostos: false, anularFacturas: false, aprobarCreditos: false, editarPrecios: false, enviarSMS: true, configurarEmpresa: false, gestionarEmpresas: false }
  },
  {
    id: 'ROLE-WAREHOUSE',
    name: 'Bodega',
    desc: 'Control de inventario, entradas de proveedores y verificación de costos.',
    system: false,
    permissions: { verCostos: true, anularFacturas: false, aprobarCreditos: false, editarPrecios: false, enviarSMS: false, configurarEmpresa: false, gestionarEmpresas: false }
  }
];

const INITIAL_COMPANIES = [
  {
    id: 'COMP-01',
    parentCompanyId: null, // Empresa Principal (Matriz)
    allowMultiBranch: true, // Permiso Multi-sede habilitado
    name: 'Smart-S Inventory',
    tagline: 'Celulares y Tecnología',
    sector: 'tech',
    nit: '901.482.390-4',
    address: 'Calle 53 # 47-28, Local 108',
    city: 'Medellín, Colombia',
    phone: '+57 304 512 8890',
    email: 'ventas@smart-s.co',
    website: 'www.smart-s.co',
    logoDataUrl: '',
    warrantyNote: 'Equipos nuevos: 12 meses de garantía por defectos de fábrica. Accesorios: 30 días. No cubre golpes, humedad ni pantalla rota.',
    themeColors: { ...THEME_PRESETS[0] },
    params: {
      useDualId: true,
      useSerial: true,
      hideIdOnReceipt: true,
      requireInvoicePhoto: true,
      defaultWarrantyMonths: 12,
      lowStockAlertDefault: 5,
      customAttr1: '',
      customAttr2: '',
      customId1: ''
    },
    smsBalance: 380,
    nextInvoiceSeq: 1046,
    nextPurchaseSeq: 504,
    nextReceiptSeq: 804,
    nextSupplierSeq: 5,
    data: {
      equipment: [
        { id: 'EQ-001', code: 'IPH15PM-256N', name: 'iPhone 15 Pro Max', brand: 'Apple', color: 'Titanio Natural', capacity: '256 GB', status: 'Disponible', salePrice: 5490000, costPrice: 4650000, imei1: '356842109483712', imei2: '356842109483720', serial: 'F2LZN8Q29P', warrantyMonths: 12 },
        { id: 'EQ-002', code: 'IPH14-128M', name: 'iPhone 14', brand: 'Apple', color: 'Medianoche', capacity: '128 GB', status: 'Disponible', salePrice: 3150000, costPrice: 2620000, imei1: '354918273645011', imei2: '354918273645029', serial: 'G6TKL4M10X', warrantyMonths: 12 },
        { id: 'EQ-003', code: 'S24U-512G', name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', color: 'Gris Titanio', capacity: '512 GB', status: 'Disponible', salePrice: 5190000, costPrice: 4380000, imei1: '352981104729301', imei2: '352981104729319', serial: 'R5CW801ABCD', warrantyMonths: 12 },
        { id: 'EQ-004', code: 'A55-256A', name: 'Samsung Galaxy A55 5G', brand: 'Samsung', color: 'Azul Hielo', capacity: '256 GB', status: 'Disponible', salePrice: 1690000, costPrice: 1360000, imei1: '357012938475610', imei2: '357012938475628', serial: 'R5CX204EFGH', warrantyMonths: 12 },
        { id: 'EQ-005', code: 'RN13P-256N', name: 'Xiaomi Redmi Note 13 Pro', brand: 'Xiaomi', color: 'Negro Ocaso', capacity: '256 GB', status: 'Disponible', salePrice: 1180000, costPrice: 920000, imei1: '864209182736451', imei2: '864209182736469', serial: 'XM24098871A', warrantyMonths: 12 },
        { id: 'EQ-006', code: 'PX6P-512Y', name: 'Xiaomi Poco X6 Pro 5G', brand: 'Xiaomi', color: 'Amarillo', capacity: '512 GB', status: 'Disponible', salePrice: 1590000, costPrice: 1275000, imei1: '869102938475112', imei2: '869102938475120', serial: 'XM24112233P', warrantyMonths: 12 },
        { id: 'EQ-007', code: 'E50F-256B', name: 'Motorola Edge 50 Fusion', brand: 'Motorola', color: 'Azul Ártico', capacity: '256 GB', status: 'Disponible', salePrice: 1390000, costPrice: 1110000, imei1: '355612908374651', imei2: '355612908374669', serial: 'ZY32G98Q11', warrantyMonths: 12 },
        { id: 'EQ-008', code: 'IPAD10-64S', name: 'iPad 10ª Gen Wi-Fi', brand: 'Apple', color: 'Plata', capacity: '64 GB', status: 'Disponible', salePrice: 1850000, costPrice: 1510000, imei1: 'N/A (Solo Wi-Fi)', imei2: 'N/A', serial: 'DLX8K902Q1M', warrantyMonths: 12 },
        { id: 'EQ-009', code: 'S23FE-128M', name: 'Samsung Galaxy S23 FE', brand: 'Samsung', color: 'Verde Menta', capacity: '128 GB', status: 'En Garantía', salePrice: 2290000, costPrice: 1890000, imei1: '358844112299331', imei2: '358844112299349', serial: 'R5CV419RMA9', warrantyMonths: 12 },
        { id: 'EQ-010', code: 'IPH13-128A', name: 'iPhone 13', brand: 'Apple', color: 'Azul', capacity: '128 GB', status: 'Vendido', salePrice: 2650000, costPrice: 2210000, imei1: '351908765432109', imei2: '351908765432117', serial: 'C39HJ821LP0', warrantyMonths: 12 },
        { id: 'EQ-011', code: 'A35-128N', name: 'Samsung Galaxy A35 5G', brand: 'Samsung', color: 'Negro Grafito', capacity: '128 GB', status: 'Vendido', salePrice: 1290000, costPrice: 1020000, imei1: '356112233445566', imei2: '356112233445574', serial: 'R5CX771KM21', warrantyMonths: 12 },
      ],
      accessories: [
        { id: 'AC-001', code: 'CAR-AP20W', name: 'Cargador Apple USB-C 20W Original', category: 'Carga', lot: 'LOT-2411A', stock: 3, minStock: 8, salePrice: 95000, costPrice: 64000, warrantyMonths: 3 },
        { id: 'AC-002', code: 'CAB-USBC-L', name: 'Cable USB-C a Lightning Trenzado 1m', category: 'Cables', lot: 'LOT-2410C', stock: 22, minStock: 10, salePrice: 45000, costPrice: 21000, warrantyMonths: 1 },
        { id: 'AC-003', code: 'FUN-MAG15P', name: 'Funda MagSafe Silicona iPhone 15 Pro', category: 'Protección', lot: 'LOT-2412B', stock: 16, minStock: 6, salePrice: 55000, costPrice: 26000, warrantyMonths: 1 },
        { id: 'AC-004', code: 'VID-9D-PRI', name: 'Vidrio Templado 9D Privacidad Universal', category: 'Protección', lot: 'LOT-2409E', stock: 4, minStock: 12, salePrice: 28000, costPrice: 9500, warrantyMonths: 0 },
        { id: 'AC-005', code: 'AUD-RB5', name: 'Audífonos Xiaomi Redmi Buds 5', category: 'Audio', lot: 'LOT-2411F', stock: 11, minStock: 5, salePrice: 185000, costPrice: 129000, warrantyMonths: 6 },
        { id: 'AC-006', code: 'PBK-ANK10', name: 'Power Bank Anker 10.000mAh PD 20W', category: 'Energía', lot: 'LOT-2408D', stock: 2, minStock: 5, salePrice: 165000, costPrice: 118000, warrantyMonths: 6 },
        { id: 'AC-007', code: 'CAR-SAM45', name: 'Cargador Rápido Samsung 45W USB-C', category: 'Carga', lot: 'LOT-2412A', stock: 9, minStock: 6, salePrice: 135000, costPrice: 91000, warrantyMonths: 3 },
      ],
      suppliers: [
        { id: 'SUP-01', name: 'Distribuidora TechAndes S.A.S.', nit: '900.842.119-2', phone: '+57 604 321 4450', contact: 'Andrés Morales', city: 'Medellín', supplies: 'Apple, Samsung, iPad' },
        { id: 'SUP-02', name: 'Importaciones MóvilCol Ltda.', nit: '901.209.883-5', phone: '+57 601 745 2019', contact: 'Paula Restrepo', city: 'Bogotá', supplies: 'Xiaomi, Motorola, Gama Media' },
        { id: 'SUP-03', name: 'Accesorios Digitales del Valle', nit: '890.412.667-1', phone: '+57 602 889 1304', contact: 'Felipe Ospina', city: 'Cali', supplies: 'Fundas, Vidrios 9D, Cables' },
        { id: 'SUP-04', name: 'MegaCarga Energía Express', nit: '901.558.204-8', phone: '+57 311 490 8821', contact: 'Laura Bermúdez', city: 'Medellín', supplies: 'Cargadores 20W/45W, Power Banks' },
      ],
      purchases: [
        {
          id: 'CMP-503', invoiceNo: 'FE-88241', date: '2026-12-19', supplierId: 'SUP-01',
          productLabel: 'iPhone 15 Pro Max 256GB (x1)', qty: 1, imeiRef: '356842109483712', totalCost: 4650000,
          notes: 'Equipo sellado con factura electrónica', fileName: 'factura_FE-88241_techandes.svg', fileType: 'image/svg+xml',
          fileUrl: generateMockInvoiceSVG({ supplier: 'Distribuidora TechAndes S.A.S.', invoiceNo: 'FE-88241', date: '19 Dic 2026', total: 4650000, items: [{ name: 'iPhone 15 Pro Max 256GB Titanio', qty: 1, total: 4650000 }] })
        },
        {
          id: 'CMP-502', invoiceNo: 'IMC-10492', date: '2026-12-14', supplierId: 'SUP-02',
          productLabel: 'Xiaomi Redmi Note 13 Pro + Poco X6 Pro', qty: 2, imeiRef: '864209182736451 / 869102938475112', totalCost: 2195000,
          notes: 'Garantía directa importador 12 meses', fileName: 'factura_IMC-10492_movilcol.svg', fileType: 'image/svg+xml',
          fileUrl: generateMockInvoiceSVG({ supplier: 'Importaciones MóvilCol Ltda.', invoiceNo: 'IMC-10492', date: '14 Dic 2026', total: 2195000, items: [{ name: 'Xiaomi Redmi Note 13 Pro 256GB', qty: 1, total: 920000 }, { name: 'Xiaomi Poco X6 Pro 5G 512GB', qty: 1, total: 1275000 }] })
        },
        {
          id: 'CMP-501', invoiceNo: 'ADV-3391', date: '2026-12-08', supplierId: 'SUP-03',
          productLabel: 'Lote Fundas MagSafe + Vidrios 9D', qty: 40, imeiRef: 'Por Lote (Sin código)', totalCost: 606000,
          notes: 'Reposición de vitrina accesorios', fileName: 'factura_ADV-3391_valle.svg', fileType: 'image/svg+xml',
          fileUrl: generateMockInvoiceSVG({ supplier: 'Accesorios Digitales del Valle', invoiceNo: 'ADV-3391', date: '08 Dic 2026', total: 606000, items: [{ name: 'Fundas MagSafe Silicona iPhone 15 Pro', qty: 16, total: 416000 }, { name: 'Vidrios Templados 9D Privacidad', qty: 20, total: 190000 }] })
        }
      ],
      customers: [
        {
          id: 'CLI-01', name: 'Valentina Gómez Ríos', doc: '1.037.654.219', phone: '310 482 9912', email: 'valentina.gomez@correo.co',
          tags: ['Gama Alta', 'Crédito Aprobado'], smsOptIn: true,
          credit: { approved: true, provider: 'Addi', reference: 'ADDI-99412', limit: 4500000, used: 1850000, status: 'Al día', lastPayment: '2026-12-10', payments: [
            { receiptNo: 'ABN-801', date: '2026-12-10', amount: 600000, method: 'Transferencia Nequi' },
            { receiptNo: 'ABN-794', date: '2026-11-12', amount: 450000, method: 'Efectivo' }
          ]}
        },
        {
          id: 'CLI-02', name: 'Mateo Herrera Palacio', doc: '1.017.882.405', phone: '300 715 3340', email: 'mateo.hp@correo.co',
          tags: ['Frecuente', 'Crédito Aprobado'], smsOptIn: true,
          credit: { approved: true, provider: 'PayJoy', reference: 'PJ-44201', limit: 3000000, used: 2290000, status: 'En Mora', lastPayment: '2026-10-28', payments: [
            { receiptNo: 'ABN-788', date: '2026-10-28', amount: 300000, method: 'Efectivo' }
          ]}
        },
        {
          id: 'CLI-03', name: 'Sara Daniela Mejía', doc: '1.152.340.911', phone: '314 609 2218', email: 'sara.mejia@correo.co',
          tags: ['Frecuente'], smsOptIn: true,
          credit: { approved: false, provider: null, reference: '', limit: 0, used: 0, status: 'Inactivo', payments: [] }
        },
        {
          id: 'CLI-04', name: 'Carlos Eduardo Pino', doc: '71.384.992', phone: '320 551 7743', email: 'cpino@correo.co',
          tags: ['Gama Alta', 'Crédito Aprobado'], smsOptIn: false,
          credit: { approved: true, provider: 'Sistecrédito', reference: 'SIS-88210', limit: 6000000, used: 1290000, status: 'Activo', lastPayment: '2026-12-15', payments: [
            { receiptNo: 'ABN-803', date: '2026-12-15', amount: 800000, method: 'Bancolombia QR' }
          ]}
        },
        {
          id: 'CLI-05', name: 'Juliana Torres Vélez', doc: '1.036.992.418', phone: '318 294 6055', email: 'juliana.t@correo.co',
          tags: ['Crédito Aprobado', 'Frecuente'], smsOptIn: true,
          credit: { approved: true, provider: 'Crédito Propio', reference: 'CP-102', limit: 2500000, used: 500000, status: 'Al día', lastPayment: '2026-12-18', payments: [
            { receiptNo: 'ABN-802', date: '2026-12-18', amount: 350000, method: 'Efectivo' }
          ]}
        },
        {
          id: 'CLI-06', name: 'Esteban Arango Zapata', doc: '1.020.449.812', phone: '301 884 1190', email: 'esteban.az@correo.co',
          tags: ['Frecuente'], smsOptIn: true,
          credit: { approved: false, provider: null, reference: '', limit: 0, used: 0, status: 'Inactivo', payments: [] }
        }
      ],
      sales: [
        {
          invoiceNo: 'FAC-1045', date: TODAY_ISO, time: '09:10 a.m.', customerId: 'CLI-01', customerName: 'Valentina Gómez Ríos',
          paymentMethod: 'Transferencia', seller: 'Camila Suárez', total: 213000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'accessory', id: 'AC-005', name: 'Audífonos Xiaomi Redmi Buds 5', qty: 1, price: 185000, warrantyUntil: addMonthsISO(TODAY_ISO, 6), imei1: null, imei2: null },
            { type: 'accessory', id: 'AC-004', name: 'Vidrio Templado 9D Privacidad Universal', qty: 1, price: 28000, warrantyUntil: null, imei1: null, imei2: null }
          ]
        },
        {
          invoiceNo: 'FAC-1044', date: TODAY_ISO, time: '08:42 a.m.', customerId: 'CLI-03', customerName: 'Sara Daniela Mejía',
          paymentMethod: 'Efectivo', seller: 'Santiago Ruiz', total: 150000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'accessory', id: 'AC-001', name: 'Cargador Apple USB-C 20W Original', qty: 1, price: 95000, warrantyUntil: addMonthsISO(TODAY_ISO, 3), imei1: null, imei2: null },
            { type: 'accessory', id: 'AC-003', name: 'Funda MagSafe Silicona iPhone 15 Pro', qty: 1, price: 55000, warrantyUntil: addMonthsISO(TODAY_ISO, 1), imei1: null, imei2: null }
          ]
        },
        {
          invoiceNo: 'FAC-1043', date: '2026-12-18', time: '04:15 p.m.', customerId: 'CLI-04', customerName: 'Carlos Eduardo Pino',
          paymentMethod: 'Sistecrédito', seller: 'Camila Suárez', total: 1290000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'equipment', id: 'EQ-011', name: 'Samsung Galaxy A35 5G (128 GB · Negro Grafito)', qty: 1, price: 1290000, warrantyUntil: '2027-12-18', imei1: '356112233445566', imei2: '356112233445574', serial: 'R5CX771KM21' }
          ]
        },
        {
          invoiceNo: 'FAC-1042', date: '2026-11-29', time: '11:30 a.m.', customerId: 'CLI-01', customerName: 'Valentina Gómez Ríos',
          paymentMethod: 'Addi', seller: 'Santiago Ruiz', total: 2650000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'equipment', id: 'EQ-010', name: 'iPhone 13 (128 GB · Azul)', qty: 1, price: 2650000, warrantyUntil: '2027-11-29', imei1: '351908765432109', imei2: '351908765432117', serial: 'C39HJ821LP0' }
          ]
        },
        {
          invoiceNo: 'FAC-1041', date: '2026-08-14', time: '03:05 p.m.', customerId: 'CLI-02', customerName: 'Mateo Herrera Palacio',
          paymentMethod: 'PayJoy', seller: 'Camila Suárez', total: 2290000, status: 'En Garantía (RMA)', warrantyStatus: 'En Proceso RMA',
          items: [
            { type: 'equipment', id: 'EQ-009', name: 'Samsung Galaxy S23 FE (128 GB · Verde Menta)', qty: 1, price: 2290000, warrantyUntil: '2027-08-14', imei1: '358844112299331', imei2: '358844112299349', serial: 'R5CV419RMA9' }
          ]
        }
      ],
      smsHistory: [
        { id: 'SMS-02', date: '15 Dic 2026', segment: 'Crédito Aprobado', recipients: 3, creditsUsed: 3, preview: 'Recuerda que tienes cupo disponible en Smart-S Inventory para estrenar equipo en diciembre.' },
        { id: 'SMS-01', date: '02 Dic 2026', segment: 'Todos con permiso SMS', recipients: 5, creditsUsed: 5, preview: 'Navidad Smart-S: lleva vidrio templado gratis por compras mayores a $150.000.' }
      ],
      logs: [
        { id: 'LOG-10', time: '22 Dic 2026 · 09:10 a.m.', user: 'Camila Suárez', role: 'Administrador', module: 'POS', type: 'Venta', detail: 'Generó factura FAC-1045 por $213.000 (Transferencia).' },
        { id: 'LOG-09', time: '22 Dic 2026 · 08:42 a.m.', user: 'Santiago Ruiz', role: 'Vendedor', module: 'POS', type: 'Venta', detail: 'Generó factura FAC-1044 por $150.000 (Efectivo).' },
        { id: 'LOG-08', time: '20 Dic 2026 · 05:22 p.m.', user: 'Camila Suárez', role: 'Administrador', module: 'Inventario', type: 'Precio', detail: 'Actualizó precio de iPhone 15 Pro Max de $5.650.000 a $5.490.000.' },
        { id: 'LOG-07', time: '19 Dic 2026 · 02:18 p.m.', user: 'Daniela Ortiz', role: 'Bodega', module: 'Compras', type: 'Stock', detail: 'Registró factura FE-88241 (TechAndes) con 1 equipo iPhone 15 Pro Max.' },
        { id: 'LOG-06', time: '18 Dic 2026 · 04:15 p.m.', user: 'Camila Suárez', role: 'Administrador', module: 'Créditos', type: 'Abono', detail: 'Registró abono ABN-802 por $350.000 para Juliana Torres Vélez.' },
      ],
      weeklySales: [
        { day: 'Lun', amount: 1850000 },
        { day: 'Mar', amount: 2490000 },
        { day: 'Mié', amount: 1620000 },
        { day: 'Jue', amount: 3150000 },
        { day: 'Vie', amount: 4280000 },
        { day: 'Sáb', amount: 5120000 },
        { day: 'Dom', amount: 363000 }
      ]
    }
  },
  {
    id: 'COMP-02',
    parentCompanyId: null, // Empresa Principal independiente
    allowMultiBranch: false, // Empresa única normal (sin sedes)
    name: 'UrbanStep Calzado',
    tagline: 'Calzado y Zapatos',
    sector: 'shoes',
    nit: '901.774.210-8',
    address: 'Cra. 15 # 93-42, Local 204',
    city: 'Bogotá, Colombia',
    phone: '+57 312 640 1982',
    email: 'hola@urbanstep.co',
    website: 'www.urbanstep.co',
    logoDataUrl: '',
    warrantyNote: 'Calzado: 90 días por costuras o despegue de suela. Cambios de talla dentro de 15 días con caja original.',
    themeColors: { ...THEME_PRESETS[1] },
    params: {
      useDualId: true,
      useSerial: true,
      hideIdOnReceipt: true,
      requireInvoicePhoto: true,
      defaultWarrantyMonths: 3,
      lowStockAlertDefault: 6,
      customAttr1: '',
      customAttr2: '',
      customId1: ''
    },
    smsBalance: 145,
    nextInvoiceSeq: 2004,
    nextPurchaseSeq: 902,
    nextReceiptSeq: 302,
    nextSupplierSeq: 3,
    data: {
      equipment: [
        { id: 'SH-001', code: 'NK-AF1-40B', name: 'Nike Air Force 1 Low', brand: 'Nike', color: 'Blanco', capacity: 'Talla 40', status: 'Disponible', salePrice: 489000, costPrice: 310000, imei1: 'CJ-AF1-2026-001', imei2: '7701234567890', serial: 'AF1-BL-40', warrantyMonths: 3 },
        { id: 'SH-002', code: 'AD-SMBA-38N', name: 'Adidas Samba OG', brand: 'Adidas', color: 'Negro / Crema', capacity: 'Talla 38', status: 'Disponible', salePrice: 465000, costPrice: 295000, imei1: 'CJ-SMB-2026-014', imei2: '7701234567912', serial: 'SMB-NG-38', warrantyMonths: 3 },
        { id: 'SH-003', code: 'NB-550-41G', name: 'New Balance 550 Vintage', brand: 'New Balance', color: 'Gris / Blanco', capacity: 'Talla 41', status: 'Disponible', salePrice: 520000, costPrice: 340000, imei1: 'CJ-NB55-2026-008', imei2: '7701234567999', serial: 'NB550-41', warrantyMonths: 3 },
        { id: 'SH-004', code: 'PM-SUEDE-37V', name: 'Puma Suede Classic XXI', brand: 'Puma', color: 'Verde Oliva', capacity: 'Talla 37', status: 'En Garantía', salePrice: 379000, costPrice: 235000, imei1: 'CJ-PM-2026-021', imei2: '7701234568001', serial: 'PM-SUE-37', warrantyMonths: 3 },
      ],
      accessories: [
        { id: 'SA-001', code: 'MED-ALG3', name: 'Pack Medias Algodón Deportivas x3', category: 'Medias', lot: 'LOT-Z26A', stock: 4, minStock: 10, salePrice: 32000, costPrice: 14000, warrantyMonths: 0 },
        { id: 'SA-002', code: 'IMP-ESP200', name: 'Protector Impermeabilizante 200ml', category: 'Cuidado', lot: 'LOT-Z26B', stock: 18, minStock: 6, salePrice: 48000, costPrice: 22000, warrantyMonths: 1 },
        { id: 'SA-003', code: 'COR-PLA120', name: 'Cordones Planos Premium 120cm', category: 'Repuestos', lot: 'LOT-Z26C', stock: 30, minStock: 8, salePrice: 15000, costPrice: 5500, warrantyMonths: 0 },
      ],
      suppliers: [
        { id: 'ZSUP-01', name: 'Distribuidora SportLine Bogotá', nit: '900.311.498-1', phone: '+57 601 554 9021', contact: 'Ricardo Vega', city: 'Bogotá', supplies: 'Nike, Adidas, Puma' },
        { id: 'ZSUP-02', name: 'Textiles & Cuidado Andino', nit: '890.512.004-7', phone: '+57 315 229 8840', contact: 'Marta Quintero', city: 'Bucaramanga', supplies: 'Medias, Plantillas, Sprays' },
      ],
      purchases: [
        {
          id: 'CMP-901', invoiceNo: 'SL-55412', date: '2026-12-16', supplierId: 'ZSUP-01',
          productLabel: 'Nike Air Force 1 + Adidas Samba (x2 pares)', qty: 2, imeiRef: 'CJ-AF1-2026-001 / CJ-SMB-2026-014', totalCost: 605000,
          notes: 'Colección fin de año', fileName: 'factura_SL-55412_sportline.svg', fileType: 'image/svg+xml',
          fileUrl: generateMockInvoiceSVG({ supplier: 'Distribuidora SportLine Bogotá', invoiceNo: 'SL-55412', date: '16 Dic 2026', total: 605000, items: [{ name: 'Nike Air Force 1 Low T40', qty: 1, total: 310000 }, { name: 'Adidas Samba OG T38', qty: 1, total: 295000 }] })
        }
      ],
      customers: [
        {
          id: 'ZCLI-01', name: 'Sofía Martínez León', doc: '1.019.442.871', phone: '311 889 4412', email: 'sofia.ml@correo.co',
          tags: ['Frecuente', 'Crédito Aprobado'], smsOptIn: true,
          credit: { approved: true, provider: 'Addi', reference: 'ADDI-Z109', limit: 1800000, used: 489000, status: 'Al día', lastPayment: '2026-12-12', payments: [
            { receiptNo: 'ABN-301', date: '2026-12-12', amount: 200000, method: 'Transferencia Nequi' }
          ]}
        },
        {
          id: 'ZCLI-02', name: 'Diego Alejandro Cruz', doc: '80.449.210', phone: '321 774 2219', email: 'diego.cruz@correo.co',
          tags: ['Crédito Aprobado'], smsOptIn: true,
          credit: { approved: true, provider: 'Sistecrédito', reference: 'SIS-Z552', limit: 2200000, used: 520000, status: 'Activo', lastPayment: '2026-12-05', payments: [] }
        },
      ],
      sales: [
        {
          invoiceNo: 'FAC-2003', date: TODAY_ISO, time: '10:05 a.m.', customerId: 'ZCLI-01', customerName: 'Sofía Martínez León',
          paymentMethod: 'Addi', seller: 'Super Admin', total: 489000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'equipment', id: 'SH-001', name: 'Nike Air Force 1 Low (Talla 40 · Blanco)', qty: 1, price: 489000, warrantyUntil: addMonthsISO(TODAY_ISO, 3), imei1: 'CJ-AF1-2026-001', imei2: '7701234567890', serial: 'AF1-BL-40' }
          ]
        }
      ],
      smsHistory: [
        { id: 'ZSMS-01', date: '10 Dic 2026', segment: 'Todos con permiso SMS', recipients: 2, creditsUsed: 2, preview: 'Estrena tenis en UrbanStep con 10% en tu segunda compra usando Addi o Sistecredito.' }
      ],
      logs: [
        { id: 'ZLOG-01', time: '22 Dic 2026 · 10:05 a.m.', user: 'Super Admin', role: 'Super Admin', module: 'POS', type: 'Venta', detail: 'Vendió Nike Air Force 1 Low T40 (FAC-2003) con Addi.' }
      ],
      weeklySales: [
        { day: 'Lun', amount: 420000 },
        { day: 'Mar', amount: 780000 },
        { day: 'Mié', amount: 510000 },
        { day: 'Jue', amount: 960000 },
        { day: 'Vie', amount: 1450000 },
        { day: 'Sáb', amount: 1920000 },
        { day: 'Dom', amount: 489000 }
      ]
    }
  },
  {
    id: 'COMP-03',
    parentCompanyId: 'COMP-01', // Sede / otro negocio de Smart-S Inventory
    name: 'Smart-S Norte',
    tagline: 'Sede Norte · Celulares y Accesorios',
    sector: 'tech',
    nit: '901.482.390-4',
    address: 'Av. El Poblado · CC Mayorca, Local 214',
    city: 'Medellín, Colombia',
    phone: '+57 304 512 8890',
    email: 'norte@smart-s.co',
    website: 'www.smart-s.co',
    logoDataUrl: '',
    warrantyNote: 'Equipos nuevos: 12 meses de garantía por defectos de fábrica. Accesorios: 30 días. Sede Norte.',
    themeColors: { ...THEME_PRESETS[0] },
    params: {
      useDualId: true,
      useSerial: true,
      hideIdOnReceipt: true,
      requireInvoicePhoto: true,
      defaultWarrantyMonths: 12,
      lowStockAlertDefault: 5,
      customAttr1: '',
      customAttr2: '',
      customId1: ''
    },
    smsBalance: 120,
    nextInvoiceSeq: 3002,
    nextPurchaseSeq: 702,
    nextReceiptSeq: 402,
    nextSupplierSeq: 2,
    data: {
      equipment: [
        { id: 'SN-001', code: 'A55-128N', name: 'Samsung Galaxy A55 5G', brand: 'Samsung', color: 'Negro Grafito', capacity: '128 GB', status: 'Disponible', salePrice: 1590000, costPrice: 1290000, imei1: '359988776655441', imei2: '359988776655459', serial: 'R5CN10203', warrantyMonths: 12 },
        { id: 'SN-002', code: 'RN13-128A', name: 'Xiaomi Redmi Note 13', brand: 'Xiaomi', color: 'Azul Hielo', capacity: '128 GB', status: 'Disponible', salePrice: 890000, costPrice: 680000, imei1: '861234567890123', imei2: '861234567890131', serial: 'XMN13-901', warrantyMonths: 12 },
      ],
      accessories: [
        { id: 'SNA-001', code: 'CAR-20W-N', name: 'Cargador USB-C 20W', category: 'Carga', lot: 'LOT-N01', stock: 7, minStock: 5, salePrice: 85000, costPrice: 54000, warrantyMonths: 3 },
        { id: 'SNA-002', code: 'VID-9D-N', name: 'Vidrio Templado 9D', category: 'Protección', lot: 'LOT-N02', stock: 3, minStock: 8, salePrice: 25000, costPrice: 8500, warrantyMonths: 0 },
      ],
      suppliers: [
        { id: 'NSUP-01', name: 'Distribuidora TechAndes S.A.S.', nit: '900.842.119-2', phone: '+57 604 321 4450', contact: 'Andrés Morales', city: 'Medellín', supplies: 'Samsung, Xiaomi' },
      ],
      purchases: [],
      customers: [
        {
          id: 'NCLI-01', name: 'Sebastián Díaz Mora', doc: '1.036.882.110', phone: '315 667 8821', email: 'sebas.dm@correo.co',
          tags: ['Frecuente', 'Crédito Aprobado'], smsOptIn: true,
          credit: { approved: true, provider: 'PayJoy', reference: 'PJ-N088', limit: 2000000, used: 890000, status: 'Activo', lastPayment: '2026-12-19', payments: [] }
        }
      ],
      sales: [
        {
          invoiceNo: 'FAC-3001', date: TODAY_ISO, time: '09:30 a.m.', customerId: 'NCLI-01', customerName: 'Sebastián Díaz Mora',
          paymentMethod: 'PayJoy', seller: 'Camila Suárez', total: 890000, status: 'Completada', warrantyStatus: 'Vigente',
          items: [
            { type: 'equipment', id: 'SN-002', name: 'Xiaomi Redmi Note 13 (128 GB · Azul Hielo)', qty: 1, price: 890000, warrantyUntil: addMonthsISO(TODAY_ISO, 12), imei1: '861234567890123', imei2: '861234567890131', serial: 'XMN13-901' }
          ]
        }
      ],
      smsHistory: [],
      logs: [
        { id: 'NLOG-01', time: '22 Dic 2026 · 09:30 a.m.', user: 'Camila Suárez', role: 'Administrador', module: 'POS', type: 'Venta', detail: 'Vendió Xiaomi Redmi Note 13 (FAC-3001) en Smart-S Norte.' }
      ],
      weeklySales: [
        { day: 'Lun', amount: 320000 }, { day: 'Mar', amount: 540000 }, { day: 'Mié', amount: 280000 },
        { day: 'Jue', amount: 610000 }, { day: 'Vie', amount: 980000 }, { day: 'Sáb', amount: 1120000 }, { day: 'Dom', amount: 890000 }
      ]
    }
  }
];

const INITIAL_USERS = [
  { id: 'USR-00', name: 'Alejandro Rojas', email: 'superadmin@smart-s.co', password: 'super123', roleId: 'ROLE-SUPER', role: 'Super Admin', companyId: null, active: true },
  { id: 'USR-01', name: 'Camila Suárez', email: 'camila@smart-s.co', password: 'admin123', roleId: 'ROLE-ADMIN', role: 'Administrador', companyId: 'COMP-01', active: true },
  { id: 'USR-02', name: 'Santiago Ruiz', email: 'santiago@smart-s.co', password: 'ventas123', roleId: 'ROLE-SELLER', role: 'Vendedor', companyId: 'COMP-01', active: true },
  { id: 'USR-03', name: 'Daniela Ortiz', email: 'daniela@smart-s.co', password: 'bodega123', roleId: 'ROLE-WAREHOUSE', role: 'Bodega', companyId: 'COMP-01', active: true },
  { id: 'USR-04', name: 'Felipe Cárdenas', email: 'felipe@smart-s.co', password: 'felipe123', roleId: 'ROLE-SELLER', role: 'Vendedor', companyId: 'COMP-01', active: false },
  { id: 'USR-05', name: 'Mariana López', email: 'admin@urbanstep.co', password: 'urban123', roleId: 'ROLE-ADMIN', role: 'Administrador', companyId: 'COMP-02', active: true },
];

const state = {
  currentView: 'dashboard',
  currentUser: null,
  role: 'admin',
  theme: 'light',
  activeCompanyId: 'COMP-01',
  companies: INITIAL_COMPANIES,
  roles: INITIAL_ROLES,
  users: INITIAL_USERS,

  // Punteros activos a la empresa seleccionada (evitan mezclar datos entre empresas)
  store: null,
  sector: 'tech',
  themeColors: { ...THEME_PRESETS[0] },
  params: null,
  equipment: [],
  accessories: [],
  suppliers: [],
  purchases: [],
  customers: [],
  sales: [],
  smsHistory: [],
  logs: [],
  weeklySales: [],
  smsBalance: 0,
  nextInvoiceSeq: 1000,
  nextPurchaseSeq: 500,
  nextReceiptSeq: 800,
  nextSupplierSeq: 1,

  // Estado UI transitorio por vista
  inventoryTab: 'equipment',
  inventorySearch: '',
  inventoryStatusFilter: 'all',
  posSearch: '',
  posCategory: 'all',
  posCustomerId: 'walkin',
  posPaymentMethod: 'Efectivo',
  posCashReceived: '',
  cart: [],
  warrantyQuery: '',
  customerSearch: '',
  customerTagFilter: 'all',
  creditFilter: 'all',
  creditProviderFilter: 'all',
  smsSegment: 'all',
  smsMessage: 'Hola! Tenemos descuentos de hasta 15% en productos seleccionados esta semana. Visitanos hoy!',
  securityTab: 'users',
};

function getCompanyById(id) {
  return state.companies.find(c => c.id === id) || state.companies[0];
}

function getActiveCompany() {
  return getCompanyById(state.activeCompanyId);
}

function getPrincipalCompanyId(companyId) {
  const c = getCompanyById(companyId);
  return (c && c.parentCompanyId) ? c.parentCompanyId : (c ? c.id : null);
}

function getPrincipalCompanies() {
  return state.companies.filter(c => !c.parentCompanyId);
}

function getCompanyBranches(principalId) {
  return state.companies.filter(c => c.parentCompanyId === principalId);
}

function isMultiBranchEnabled(companyId) {
  const rootId = getPrincipalCompanyId(companyId || state.activeCompanyId);
  const root = state.companies.find(c => c.id === rootId);
  return Boolean(root && root.allowMultiBranch);
}

function getCompaniesGrouped() {
  const ordered = [];
  getPrincipalCompanies().forEach(p => {
    ordered.push({ company: p, isBranch: false, parent: null });
    getCompanyBranches(p.id).forEach(b => {
      ordered.push({ company: b, isBranch: true, parent: p });
    });
  });
  // Huérfanas por seguridad
  state.companies.forEach(c => {
    if (!ordered.some(x => x.company.id === c.id)) {
      ordered.push({ company: c, isBranch: Boolean(c.parentCompanyId), parent: null });
    }
  });
  return ordered;
}

function getAccessibleCompaniesForUser(user) {
  if (!user) return [];
  if (user.roleId === 'ROLE-SUPER' || user.role === 'Super Admin') {
    return getCompaniesGrouped().map(x => x.company);
  }
  const own = state.companies.find(c => c.id === user.companyId);
  if (!own) return [];
  const roleObj = getRoleObj(user.roleId || user.role);
  const isAdminUser = user.roleId === 'ROLE-ADMIN' || user.role === 'Administrador' || Boolean(roleObj && roleObj.permissions && roleObj.permissions.gestionarEmpresas);
  if (isAdminUser) {
    const rootId = own.parentCompanyId || own.id;
    const root = state.companies.find(c => c.id === rootId);
    if (!root || !root.allowMultiBranch) {
      return [own];
    }
    const branches = getCompanyBranches(rootId);
    return [root, ...branches];
  }
  return [own];
}

function getCompanyParams() {
  const c = getActiveCompany();
  if (!c.params) {
    c.params = {
      useDualId: c.sector === 'tech',
      useSerial: true,
      hideIdOnReceipt: true,
      requireInvoicePhoto: true,
      defaultWarrantyMonths: c.sector === 'tech' ? 12 : 3,
      lowStockAlertDefault: 5,
      customAttr1: '',
      customAttr2: '',
      customId1: ''
    };
  }
  return c.params;
}

function getSectorCfg() {
  const c = getActiveCompany();
  const base = SECTOR_CONFIGS[c.sector] || SECTOR_CONFIGS.general;
  const p = getCompanyParams();
  return {
    ...base,
    attr1Label: p.customAttr1 ? p.customAttr1 : base.attr1Label,
    attr2Label: p.customAttr2 ? p.customAttr2 : base.attr2Label,
    idField1: p.customId1 ? p.customId1 : base.idField1,
  };
}

function getRoleObj(roleIdOrName) {
  return state.roles.find(r => r.id === roleIdOrName || r.name === roleIdOrName) || state.roles[2] || state.roles[0];
}

function getCreditProviderMeta(providerName) {
  return CREDIT_PROVIDERS.find(p => p.id === providerName) || {
    id: providerName || 'Crédito Propio',
    name: providerName || 'Crédito Propio',
    badgeCls: 'bg-brand-100 text-brand-700',
    desc: 'Financiación'
  };
}

function hexToRgba(hex, alpha) {
  const clean = String(hex || '#8B5CF6').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(ch => ch + ch).join('') : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 139;
  const g = parseInt(full.slice(2, 4), 16) || 92;
  const b = parseInt(full.slice(4, 6), 16) || 246;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darkenHex(hex, amount = 22) {
  const clean = String(hex || '#8B5CF6').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(ch => ch + ch).join('') : clean.padEnd(6, '0').slice(0, 6);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((parseInt(full.slice(0, 2), 16) || 0) - amount);
  const g = clamp((parseInt(full.slice(2, 4), 16) || 0) - amount);
  const b = clamp((parseInt(full.slice(4, 6), 16) || 0) - amount);
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function applyBrandColors(colorsObj) {
  const colors = colorsObj || state.themeColors || THEME_PRESETS[0];
  const root = document.documentElement.style;
  const primary = colors.primary || '#8B5CF6';
  const primaryDark = colors.primaryDark || darkenHex(primary, 24);
  const accent = colors.accent || '#A3E635';
  const accentDark = colors.accentDark || darkenHex(accent, 22);
  root.setProperty('--brand-primary', primary);
  root.setProperty('--brand-primary-dark', primaryDark);
  root.setProperty('--brand-primary-soft', hexToRgba(primary, 0.11));
  root.setProperty('--brand-primary-tint', hexToRgba(primary, 0.19));
  root.setProperty('--brand-primary-border', hexToRgba(primary, 0.30));
  root.setProperty('--accent-primary', accent);
  root.setProperty('--accent-primary-dark', accentDark);
  root.setProperty('--accent-soft', colors.accentSoft || hexToRgba(accent, 0.22));
  root.setProperty('--accent-text', colors.accentText || '#1F2937');
}

function persistActiveCompanyState() {
  const comp = state.companies.find(c => c.id === state.activeCompanyId);
  if (!comp) return;
  comp.sector = state.sector;
  comp.themeColors = state.themeColors;
  comp.params = state.params;
  comp.smsBalance = state.smsBalance;
  comp.nextInvoiceSeq = state.nextInvoiceSeq;
  comp.nextPurchaseSeq = state.nextPurchaseSeq;
  comp.nextReceiptSeq = state.nextReceiptSeq;
  comp.nextSupplierSeq = state.nextSupplierSeq;
}

function switchActiveCompany(companyId, silent = false) {
  if (state.activeCompanyId && state.store) persistActiveCompanyState();
  const comp = getCompanyById(companyId);
  if (!comp) return;

  state.activeCompanyId = comp.id;
  state.store = comp;
  state.sector = comp.sector || 'general';
  state.themeColors = comp.themeColors || { ...THEME_PRESETS[0] };
  state.params = getCompanyParams();
  state.equipment = comp.data.equipment;
  state.accessories = comp.data.accessories;
  state.suppliers = comp.data.suppliers;
  state.purchases = comp.data.purchases;
  state.customers = comp.data.customers;
  state.sales = comp.data.sales;
  state.smsHistory = comp.data.smsHistory;
  state.logs = comp.data.logs;
  state.weeklySales = comp.data.weeklySales;
  state.smsBalance = comp.smsBalance;
  state.nextInvoiceSeq = comp.nextInvoiceSeq;
  state.nextPurchaseSeq = comp.nextPurchaseSeq;
  state.nextReceiptSeq = comp.nextReceiptSeq;
  state.nextSupplierSeq = comp.nextSupplierSeq;

  // Limpiar filtros y carrito al cambiar de empresa
  state.cart = [];
  state.posCustomerId = 'walkin';
  state.posSearch = '';
  state.inventorySearch = '';
  state.customerSearch = '';
  state.warrantyQuery = '';
  state.creditFilter = 'all';
  state.creditProviderFilter = 'all';

  applyBrandColors(state.themeColors);

  if (!silent) {
    renderCurrentView();
    showToast(`Empresa activa: ${comp.name} (${getSectorCfg().name}). Datos 100% aislados.`, 'purple');
  }
}

switchActiveCompany('COMP-01', true);

let weeklyChartInstance = null;
