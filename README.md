# Smart-S Inventory

Prototipo web interactivo (MVP / SPA en HTML, CSS y JavaScript vanilla + Tailwind CSS CDN) para la gestión de:

- **Dashboard:** KPIs del día, gráfico semanal (Chart.js), equipos en garantía y últimas ventas.
- **Punto de Venta (POS):** carrito rápido, cálculo de cambio, métodos de pago (Efectivo, Transferencia, Tarjeta, Crédito) y tirilla térmica 80mm imprimible (sin mostrar identificadores internos).
- **Inventario Inteligente:** productos principales (controlados por IMEI/Serial/SKU según giro) y lotes/accesorios con alertas de stock mínimo.
- **Proveedores y Compras:** registro de proveedores y entradas con evidencia fotográfica o PDF de factura.
- **Garantías, Devoluciones y Cambios:** verificación interna de identificadores por factura, modales de confirmación con motivo obligatorio y notas crédito.
- **Clientes e Historial:** etiquetas, consentimiento SMS, historial de compras e importación masiva desde Excel/CSV.
- **Cartera y Créditos:** tabla de clientes con cupo aprobado (Addi, PayJoy, Sistecrédito, Crédito Propio, Brilla / Otros), abonos y recibos imprimibles.
- **Campañas SMS:** segmentación, contador GSM (160) / Unicode (70) y vista previa en celular.
- **Configuración:** Empresa (logo, NIT, datos fiscales y pie de factura), Parámetros (permiso Multi-sede por empresa) y Seguridad, Roles y Bitácora (Empresas Principales y Sedes).
- **Modo Claro y Oscuro** con persistencia en `localStorage`.

## Publicación en GitHub Pages

1. Sube este repositorio a GitHub.
2. Ve a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/ (root)`, luego haz clic en **Save**.
5. En ~1 minuto quedará publicado en `https://<tu-usuario>.github.io/<tu-repo>/`.

> **Nota:** Este es un prototipo visual/funcional con datos de prueba (sin backend ni base de datos real). Las credenciales y registros viven en memoria del navegador durante la sesión.
