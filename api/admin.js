<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Panel Admin · Manijas Producciones</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Alegreya:wght@400;700&family=Anton&family=Archivo+Black&family=Bebas+Neue&family=Bitter:wght@400;700&family=Cinzel:wght@500;700&family=Cormorant+Garamond:wght@500;700&family=Crimson+Text:wght@400;700&family=DM+Sans:wght@400;700&family=EB+Garamond:wght@400;700&family=Fira+Sans:wght@400;700&family=Inter:wght@400;700&family=Josefin+Sans:wght@400;700&family=Lato:wght@400;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;700&family=Merriweather:wght@400;700&family=Montserrat:wght@400;700&family=Nunito:wght@400;700&family=Open+Sans:wght@400;700&family=Oswald:wght@500;700&family=PT+Serif:wght@400;700&family=Playfair+Display:wght@500;700&family=Poppins:wght@400;700&family=Raleway:wght@400;700&family=Roboto:wght@400;700&family=Source+Sans+3:wght@400;700&family=Space+Grotesk:wght@400;700&family=Spectral:wght@400;700&display=swap" rel="stylesheet" />
  <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #0c0c0c; color: #f5f5f5; font-family: system-ui, -apple-system, sans-serif; }
    header { background: #141414; padding: 14px 20px; border-bottom: 1px solid #262626; display: flex; justify-content: space-between; align-items: center; }
    .tabs { display: flex; gap: 6px; padding: 12px 16px; background: #111; border-bottom: 1px solid #262626; overflow-x: auto; }
    .tab { background: #1e1e1e; color: #bbb; border: 1px solid #333; padding: 10px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; white-space: nowrap; font-size: 13px; }
    .tab.active { background: #dc2626; color: #fff; border-color: #dc2626; }
    main { max-width: 1120px; margin: 20px auto; padding: 0 16px 40px; }
    .panel { display: none; }
    .panel.active { display: block; }
    .box { background: #161616; border: 1px solid #292929; border-radius: 12px; padding: 18px; margin-bottom: 16px; }
    .sub-box { background: #121212; border: 1px solid #2d2d2d; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
    input, select, textarea { width: 100%; padding: 10px; margin-top: 6px; margin-bottom: 10px; border-radius: 8px; border: 1px solid #333; background: #222; color: #fff; font-size: 14px; font-family: inherit; }
    input[type="color"] { height: 42px; padding: 4px; cursor: pointer; }
    input[type="range"] { padding: 0; accent-color: #fbbf24; }
    input[type="checkbox"] { width: auto; margin: 0 6px 0 0; }
    label { font-size: 13px; color: #bbb; display: block; margin-top: 4px; }
    .btn { background: #dc2626; color: #fff; border: none; padding: 10px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 14px; }
    .btn-sec { background: #262626; border: 1px solid #444; }
    .btn-green { background: #16a34a; }
    .btn-blue { background: #2563eb; }
    .btn-amber { background: #d97706; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .row3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .kpi-card { background: #1c1c1c; border: 1px solid #303030; border-radius: 10px; padding: 14px; }
    .kpi-label { font-size: 11px; color: #aaa; text-transform: uppercase; letter-spacing: 0.5px; }
    .kpi-val { font-size: 22px; font-weight: 800; color: #fbbf24; margin-top: 4px; }
    .kpi-sub { font-size: 12px; color: #9ca3af; margin-top: 4px; }
    .reparto-box { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #131a16; border: 2px solid #16a34a; border-radius: 12px; padding: 16px; margin-bottom: 18px; }
    .reparto-item { background: #19221d; border: 1px solid #2a3d33; border-radius: 10px; padding: 14px; text-align: center; }
    @media (max-width: 720px) { .row, .row3, .reparto-box { grid-template-columns: 1fr; } }
    .item { background: #1e1e1e; border: 1px solid #2f2f2f; border-radius: 10px; padding: 14px; margin-bottom: 10px; }
    .tag { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; }
    .tag-ok { background: #14532d; color: #86efac; }
    .tag-pend { background: #78350f; color: #fde68a; }
    #reader { width: 100%; max-width: 380px; margin: 12px auto; border-radius: 10px; overflow: hidden; }
    .scan-ok { background: #14532d; border: 2px solid #22c55e; color: #dcfce7; padding: 18px; border-radius: 12px; text-align: center; margin-top: 14px; }
    .scan-err { background: #7f1d1d; border: 2px solid #ef4444; color: #fee2e2; padding: 18px; border-radius: 12px; text-align: center; margin-top: 14px; }
    .preview-img { max-height: 110px; border-radius: 8px; border: 1px solid #333; margin-bottom: 10px; display: block; }
    .preview-sec { border-radius: 10px; padding: 16px; border: 1px solid #444; margin-top: 8px; transition: all 0.2s; }
    .edit-banner { background: #1e293b; border: 1px solid #3b82f6; color: #bfdbfe; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; display: none; justify-content: space-between; align-items: center; gap: 10px; }
    .tabla-rend { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
    .tabla-rend th, .tabla-rend td { border: 1px solid #333; padding: 8px 10px; text-align: left; }
    .tabla-rend th { background: #222; color: #fbbf24; }
    .tabla-resumen-print { width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px; }
    .tabla-resumen-print td { border: 1px solid #333; padding: 9px 12px; }
    .preview-frame-wrap { background: #000; border: 2px solid #333; border-radius: 12px; overflow: hidden; margin: 0 auto; transition: max-width 0.25s ease; }
    .preview-frame-wrap iframe { width: 100%; height: 74vh; border: none; display: block; background: #0a0a0a; }
    .firmas-print { display: none; }
    @media print {
      body * { visibility: hidden; }
      #areaImpresionRendicion, #areaImpresionRendicion * { visibility: visible; }
      #areaImpresionRendicion { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; color: #000 !important; padding: 18px; }
      .no-print { display: none !important; }
      .kpi-card, .reparto-box, .reparto-item { background: #f8fafc !important; color: #000 !important; border: 1px solid #888 !important; }
      .kpi-val { color: #000 !important; }
      .tabla-rend th { background: #e5e7eb !important; color: #000 !important; }
      .tabla-rend td, .tabla-rend th, .tabla-resumen-print td { border: 1px solid #888 !important; color: #000 !important; }
      .firmas-print { display: grid !important; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 42px; text-align: center; }
    }
  </style>
</head>
<body>
  <header>
    <strong style="color:#fbbf24;">MANIJAS · ADMINISTRACIÓN</strong>
    <a href="/" target="_blank" style="color:#aaa;text-decoration:none;font-size:13px;">↗ Abrir web pública en nueva pestaña</a>
  </header>

  <div id="loginBox" style="max-width:380px;margin:60px auto;padding:0 16px;">
    <div class="box">
      <h3 style="margin-top:0;">Acceso Producción</h3>
      <input id="passInput" type="password" placeholder="Contraseña de administrador" />
      <button class="btn" style="width:100%;" onclick="ingresar()">Entrar</button>
      <div id="loginErr" style="color:#f87171;font-size:13px;margin-top:8px;"></div>
    </div>
  </div>

  <div id="appAdmin" style="display:none;">
    <div class="tabs">
      <button class="tab active" onclick="verTab('eventos', this)">Eventos y Cupos</button>
      <button class="tab" onclick="verTab('reservas', this)">Reservas y Entradas</button>
      <button class="tab" onclick="verTab('rendicion', this)">Rendición de Entradas</button>
      <button class="tab" onclick="verTab('acceso', this)">Control de Acceso</button>
      <button class="tab" onclick="verTab('compania', this)">Logo, Reseña y Redes</button>
      <button class="tab" onclick="verTab('integrantes', this)">Integrantes y Quiénes Somos</button>
      <button class="tab" onclick="verTab('producidos', this)">Espectáculos Producidos</button>
      <button class="tab" onclick="verTab('auspiciantes', this)">Auspiciantes</button>
      <button class="tab" onclick="verTab('vistaprevia', this)">👁️ Vista Previa Web</button>
    </div>

    <main>
      <!-- PESTAÑA 1: EVENTOS Y CUPOS -->
      <div id="tab-eventos" class="panel active">
        <div class="box">
          <h3 id="formEvTitulo" style="margin-top:0;">Crear nueva función</h3>

          <div id="editEvBanner" class="edit-banner">
            <span>✏️ Editando función: <strong id="editEvNombreTag"></strong></span>
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="cancelarEdicionEvento()">Cancelar edición</button>
          </div>

          <div class="row">
            <div>
              <label>Nombre de la obra</label>
              <input id="evTitulo" placeholder="Ej: La Tempestad" />
            </div>
            <div>
              <label>Nombre del grupo o compañía</label>
              <input id="evGrupo" value="Manijas Producciones" />
            </div>
          </div>

          <div class="row">
            <div>
              <label>Director / Dirección</label>
              <input id="evDirector" placeholder="Ej: Gonzalo Gramonte" />
            </div>
            <div>
              <label>Afiche o foto de la obra (opcional)</label>
              <input id="evAfiche" type="file" accept="image/*" />
            </div>
          </div>
          <div id="evAficheActualBox" style="display:none;margin-bottom:10px;align-items:center;gap:10px;">
            <img id="evAfichePreview" class="preview-img" style="margin:0;max-height:70px;" />
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="quitarAficheEventoEdicion()">Quitar afiche actual</button>
          </div>

          <label>Breve sinopsis de la obra</label>
          <textarea id="evSinopsis" rows="2" placeholder="Síntesis argumental o propuesta escénica..."></textarea>

          <div class="row">
            <div>
              <label>Página web (opcional)</label>
              <input id="evWeb" placeholder="https://..." />
            </div>
            <div>
              <label>Instagram de la obra (opcional)</label>
              <input id="evIg" placeholder="@obra o https://instagram.com/..." />
            </div>
          </div>
          <div class="row">
            <div>
              <label>Facebook de la obra (opcional)</label>
              <input id="evFb" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label>Alternativa Teatral (opcional)</label>
              <input id="evAlt" placeholder="https://alternativateatral.com/..." />
            </div>
          </div>

          <div class="row">
            <div>
              <label>Fecha</label>
              <input id="evFecha" type="date" />
            </div>
            <div>
              <label>Hora</label>
              <input id="evHora" type="time" />
            </div>
          </div>

          <div class="row3">
            <div>
              <label>Nombre del teatro o sala</label>
              <input id="evSala" placeholder="Ej: Teatro Coliseo" />
            </div>
            <div>
              <label>Dirección (calle y número)</label>
              <input id="evDireccion" placeholder="Ej: 19 de Marzo 314" />
            </div>
            <div>
              <label>Ciudad / Localidad</label>
              <input id="evCiudad" placeholder="Ej: Zárate, Buenos Aires" />
            </div>
          </div>
          <label>Enlace directo de Google Maps (opcional; si lo dejás vacío se genera solo con la dirección)</label>
          <input id="evMapsUrl" placeholder="https://maps.google.com/..." />

          <div class="row">
            <div>
              <label>Precio entrada ($)</label>
              <input id="evPrecio" type="number" placeholder="8000" />
            </div>
            <div>
              <label>Cupo máximo de entradas</label>
              <input id="evCupo" type="number" placeholder="60" />
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button id="btnGuardarEv" class="btn" onclick="guardarEvento()">Publicar función</button>
            <button id="btnCancelarEv" type="button" class="btn btn-sec" style="display:none;" onclick="cancelarEdicionEvento()">Cancelar</button>
          </div>
        </div>

        <div class="box">
          <h3 style="margin-top:0;">Configuración Mercado Pago y WhatsApp</h3>
          <div class="row">
            <div>
              <label>Alias o CVU Mercado Pago</label>
              <input id="cfgAlias" placeholder="manijas.producciones.mp" />
            </div>
            <div>
              <label>WhatsApp Producción (ej: 5491155554444)</label>
              <input id="cfgWa" placeholder="5491155554444" />
            </div>
          </div>
          <button class="btn btn-sec" onclick="guardarConfig()">Guardar datos de cobro</button>
        </div>

        <div class="box">
          <h3 style="margin-top:0;">Funciones activas</h3>
          <div id="listaEventos"></div>
        </div>
      </div>

      <!-- PESTAÑA 2: RESERVAS -->
      <div id="tab-reservas" class="panel">
        <div class="box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;">Reservas y asistentes</h3>
            <button class="btn btn-sec" onclick="cargarDatos()">Actualizar</button>
          </div>
          <div id="listaReservas"></div>
        </div>
      </div>

      <!-- PESTAÑA 3: RENDICIÓN DE ENTRADAS, GASTOS Y REPARTO 70% ELENCO / 30% SALA -->
      <div id="tab-rendicion" class="panel">
        <div class="row3">
          <div class="box">
            <h3 style="margin-top:0;color:#4ade80;">🎟️ Entradas vendidas en puerta</h3>
            <p style="font-size:12px;color:#aaa;margin-top:0;">Se suma directo al monto total recaudado.</p>
            <label>Función</label>
            <select id="puertaEventoId" onchange="autocompletarPrecioPuerta()"></select>
            <div class="row">
              <div>
                <label>Cantidad</label>
                <input id="puertaCantidad" type="number" min="1" placeholder="Ej: 15" />
              </div>
              <div>
                <label>Precio unit. ($)</label>
                <input id="puertaPrecio" type="number" min="0" placeholder="8000" />
              </div>
            </div>
            <label>Detalle (opcional)</label>
            <input id="puertaNota" placeholder="Ej: Boletería efectivo" />
            <label style="display:flex;align-items:center;margin-bottom:10px;cursor:pointer;font-size:12px;">
              <input id="puertaDescontarCupo" type="checkbox" checked />
              Descontar del cupo disponible
            </label>
            <button class="btn btn-green" style="width:100%;" onclick="agregarVentaPuerta()">+ Sumar venta en puerta</button>
          </div>

          <div class="box">
            <h3 style="margin-top:0;color:#f87171;">💸 Gastos Generales</h3>
            <p style="font-size:12px;color:#aaa;margin-top:0;">Cargá detalle y monto; se resta del total recaudado.</p>
            <label>Función asociada</label>
            <select id="gastoGenEventoId"></select>
            <label>Detalle del gasto</label>
            <input id="gastoGenConcepto" placeholder="Ej: Gráfica, programas, flete, iluminación..." />
            <label>Monto ($)</label>
            <input id="gastoGenMonto" type="number" min="0" placeholder="15000" />
            <button class="btn" style="width:100%;margin-top:4px;" onclick="agregarGastoGeneral()">+ Agregar gasto general</button>
          </div>

          <div class="box">
            <h3 style="margin-top:0;color:#fbbf24;">🏛️ Gastos Institucionales</h3>
            <p style="font-size:12px;color:#aaa;margin-top:0;">SADAIC, CAPIF, AADI; se resta del total recaudado.</p>
            <label>Función asociada</label>
            <select id="gastoInstEventoId"></select>
            <div class="row">
              <div>
                <label>Entidad</label>
                <select id="gastoInstEntidad">
                  <option value="SADAIC">SADAIC</option>
                  <option value="CAPIF">CAPIF</option>
                  <option value="AADI">AADI</option>
                  <option value="AADI-CAPIF">AADI-CAPIF</option>
                  <option value="ARGENTORES">ARGENTORES</option>
                </select>
              </div>
              <div>
                <label>Monto ($)</label>
                <input id="gastoInstMonto" type="number" min="0" placeholder="12000" />
              </div>
            </div>
            <label>Detalle / N° boleta (opcional)</label>
            <input id="gastoInstDetalle" placeholder="Ej: Arancel función / Comprobante" />
            <button class="btn btn-amber" style="width:100%;" onclick="agregarGastoInstitucional()">+ Agregar gasto institucional</button>
          </div>
        </div>

        <div class="box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <h3 style="margin:0;">Rendición de Entradas, Gastos y Reparto 70% / 30%</h3>
              <span style="font-size:13px;color:#aaa;">Total recaudado menos gastos generales e institucionales = Dinero disponible (70% Elenco / 30% Sala).</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sec" onclick="cargarDatos()">Actualizar</button>
              <button class="btn btn-green" onclick="exportarRendicionCSV()">📥 Descargar CSV</button>
              <button class="btn btn-blue" onclick="window.print()">🖨️ Imprimir Rendición</button>
            </div>
          </div>

          <div class="row" style="margin-bottom:14px;">
            <div>
              <label>Filtrar rendición por función</label>
              <select id="rendFiltroEvento" onchange="renderRendicion()"></select>
            </div>
            <div>
              <label>Incluir reservas web</label>
              <select id="rendFiltroPago" onchange="renderRendicion()">
                <option value="todos">Todas las reservas web (cobradas y pendientes)</option>
                <option value="pagado">Solo reservas web cobradas / pagadas</option>
                <option value="pendiente">Solo reservas web pendientes de cobro</option>
              </select>
            </div>
          </div>

          <div id="areaImpresionRendicion">
            <div style="border-bottom:2px solid #444;padding-bottom:8px;margin-bottom:14px;">
              <strong style="font-size:18px;color:#fbbf24;">MANIJAS PRODUCCIONES · BORDEREAUX Y RENDICIÓN DE SALA</strong>
              <div id="rendTituloImpresion" style="font-size:14px;margin-top:4px;">Rendición General de Todas las Funciones</div>
            </div>

            <div class="kpi-grid" id="rendKpis"></div>
            <div class="reparto-box" id="rendRepartoBox"></div>
            <table class="tabla-resumen-print" id="rendCuadroContable"></table>

            <h4 style="margin:18px 0 6px;color:#4ade80;">1. Entradas vendidas en puerta</h4>
            <div style="overflow-x:auto;">
              <table class="tabla-rend">
                <thead>
                  <tr>
                    <th>Fecha carga</th>
                    <th>Función</th>
                    <th>Detalle</th>
                    <th>Cantidad</th>
                    <th>Valor unit.</th>
                    <th>Subtotal</th>
                    <th class="no-print">Acción</th>
                  </tr>
                </thead>
                <tbody id="rendPuertaBody"></tbody>
              </table>
            </div>

            <h4 style="margin:18px 0 6px;color:#fbbf24;">2. Entradas reservadas / vendidas por Web</h4>
            <div style="overflow-x:auto;">
              <table class="tabla-rend">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Función</th>
                    <th>Titular / WhatsApp</th>
                    <th>Cant.</th>
                    <th>Modalidad</th>
                    <th>Estado Pago</th>
                    <th>Ingreso</th>
                    <th>Importe</th>
                  </tr>
                </thead>
                <tbody id="rendTablaBody"></tbody>
              </table>
            </div>

            <h4 style="margin:18px 0 6px;color:#f87171;">3. Gastos Generales y Gastos Institucionales (SADAIC · CAPIF · AADI)</h4>
            <div style="overflow-x:auto;">
              <table class="tabla-rend">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Tipo de Gasto</th>
                    <th>Función</th>
                    <th>Detalle / Entidad</th>
                    <th>Monto</th>
                    <th class="no-print">Acción</th>
                  </tr>
                </thead>
                <tbody id="rendGastosBody"></tbody>
              </table>
            </div>

            <div class="firmas-print">
              <div>
                <div style="border-top:1px solid #000;padding-top:6px;margin-top:30px;">Firma Responsable Elenco / Compañía (70%)</div>
              </div>
              <div>
                <div style="border-top:1px solid #000;padding-top:6px;margin-top:30px;">Firma Responsable Sala / Teatro (30%)</div>
              </div>
            </div>
          </div>
        </div>

        <!-- HISTORIAL DE RENDICIONES ARCHIVADAS AL BORRAR / REINICIAR EVENTOS -->
        <div class="box no-print">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;color:#fbbf24;">📚 Historial de rendiciones archivadas (eventos borrados o reiniciados a $0)</h3>
              <span style="font-size:12px;color:#aaa;">Al borrar o reiniciar un evento, su rendición activa vuelve a $0 y queda guardada aquí.</span>
            </div>
            <button type="button" class="btn btn-sec" onclick="cargarHistorialRendiciones()">🔄 Actualizar historial</button>
          </div>
          <div id="historialRendicionesAdmin">Cargando historial...</div>
        </div>
      </div>

      <!-- PESTAÑA 4: CONTROL DE ACCESO -->
      <div id="tab-acceso" class="panel">
        <div class="box" style="text-align:center;">
          <h3 style="margin-top:0;">Escáner de acceso en puerta</h3>
          <button class="btn" onclick="iniciarCamara()">Activar cámara QR</button>
          <div id="reader"></div>

          <div style="max-width:380px;margin:16px auto 0;">
            <label>O ingresá el código manualmente:</label>
            <div style="display:flex;gap:8px;">
              <input id="codigoManual" placeholder="MNJ-XXXXXX" style="margin:0;text-transform:uppercase;" />
              <button class="btn btn-green" onclick="validarCodigo(document.getElementById('codigoManual').value)">Validar</button>
            </div>
          </div>
          <div id="resultadoScan"></div>
        </div>
      </div>

      <!-- PESTAÑA 5: LOGO, RESEÑA, REDES Y DISEÑO POR SECCIÓN -->
      <div id="tab-compania" class="panel">
        <div class="box">
          <h3 style="margin-top:0;">Identidad y Estética General (por defecto)</h3>
          <label>Logo de la compañía (PNG o JPG)</label>
          <input id="compLogoFile" type="file" accept="image/*" />
          <img id="compLogoPreview" class="preview-img" style="display:none;" />

          <div class="row3">
            <div>
              <label>Color de fondo general</label>
              <input id="colFondo" type="color" value="#0a0a0a" />
            </div>
            <div>
              <label>Color de tarjetas general</label>
              <input id="colCard" type="color" value="#151515" />
            </div>
            <div>
              <label>Color de acentos y títulos</label>
              <input id="colAcento" type="color" value="#fbbf24" />
            </div>
          </div>
          <div class="row">
            <div>
              <label>Color de botones</label>
              <input id="colBoton" type="color" value="#dc2626" />
            </div>
            <div>
              <label>Color de texto general</label>
              <input id="colTexto" type="color" value="#f5f5f5" />
            </div>
          </div>
          <div class="row">
            <div>
              <label>Tipografía títulos (general)</label>
              <select id="fontTitulos" class="font-selector"></select>
            </div>
            <div>
              <label>Tipografía textos (general)</label>
              <select id="fontCuerpo" class="font-selector"></select>
            </div>
          </div>
          <div class="row3">
            <div>
              <label>Textura fondo general (30 opciones)</label>
              <select id="texGlobal" class="tex-selector"></select>
            </div>
            <div>
              <label>Imagen fondo general (opcional)</label>
              <input id="bgImgGlobal" type="file" accept="image/*" />
            </div>
            <div>
              <label>Oscurecimiento sobre textura/foto (%)</label>
              <input id="ovGlobal" type="range" min="0" max="92" value="70" />
            </div>
          </div>
          <button type="button" class="btn btn-sec" style="font-size:12px;padding:6px 10px;" onclick="limpiarBgSeccion('global')">Quitar imagen de fondo general</button>
        </div>

        <div class="box">
          <h3 style="margin-top:0;">Personalización Individual de Cada Sección</h3>
          <p style="font-size:13px;color:#aaa;margin-top:0;">Elegí la sección que querés editar: podés cambiar su título, subtítulo, paleta de colores, 30 tipografías distintas, 30 texturas de fondo o subir una foto de fondo propia.</p>

          <label style="color:#fbbf24;font-weight:700;">Seleccionar sección a personalizar:</label>
          <select id="secSelector" onchange="cambiarSeccionEditor()">
            <option value="hero">1. Portada / Encabezado Principal (Hero)</option>
            <option value="funciones">2. Cartelera / Próximas Funciones</option>
            <option value="compania">3. Sobre Manijas Producciones (La Compañía)</option>
            <option value="integrantes">4. Quiénes Integramos el Grupo (Integrantes y CV)</option>
            <option value="producidos">5. Espectáculos Producidos (Archivo Histórico)</option>
            <option value="contacto">6. Contacto y Redes Sociales</option>
          </select>

          <div class="sub-box">
            <div class="row">
              <div>
                <label>Título de esta sección</label>
                <input id="secTitulo" placeholder="Ej: Próximas funciones" oninput="actualizarBorradorSeccion()" />
              </div>
              <div>
                <label>Subtítulo o bajada de esta sección</label>
                <input id="secSubtitulo" placeholder="Ej: Seleccioná tu función..." oninput="actualizarBorradorSeccion()" />
              </div>
            </div>

            <div class="row3">
              <div>
                <label>Color de fondo de sección</label>
                <input id="secColFondo" type="color" value="#0a0a0a" oninput="actualizarBorradorSeccion()" />
              </div>
              <div>
                <label>Color de tarjetas de sección</label>
                <input id="secColCard" type="color" value="#151515" oninput="actualizarBorradorSeccion()" />
              </div>
              <div>
                <label>Color de acento / títulos</label>
                <input id="secColAcento" type="color" value="#fbbf24" oninput="actualizarBorradorSeccion()" />
              </div>
            </div>

            <div class="row">
              <div>
                <label>Color de texto de sección</label>
                <input id="secColTexto" type="color" value="#f5f5f5" oninput="actualizarBorradorSeccion()" />
              </div>
              <div>
                <label>Color de botones de sección</label>
                <input id="secColBoton" type="color" value="#dc2626" oninput="actualizarBorradorSeccion()" />
              </div>
            </div>

            <div class="row">
              <div>
                <label>Tipografía para Títulos de esta sección</label>
                <select id="secFontTit" class="font-selector" onchange="actualizarBorradorSeccion()"></select>
              </div>
              <div>
                <label>Tipografía para Textos / CV / Sinopsis de esta sección</label>
                <select id="secFontCuerpo" class="font-selector" onchange="actualizarBorradorSeccion()"></select>
              </div>
            </div>

            <div class="row3">
              <div>
                <label>Textura de fondo (30 opciones)</label>
                <select id="secTextura" class="tex-selector" onchange="actualizarBorradorSeccion()"></select>
              </div>
              <div>
                <label>O subir imagen de fondo propia</label>
                <input id="secBgFile" type="file" accept="image/*" onchange="subirBgSeccionActual(this)" />
              </div>
              <div>
                <label>Velo oscuro sobre fondo (<span id="secOvVal">70</span>%)</label>
                <input id="secOverlay" type="range" min="0" max="92" value="70" oninput="actualizarBorradorSeccion()" />
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
              <button type="button" class="btn btn-sec" style="font-size:12px;padding:6px 10px;" onclick="limpiarBgSeccion(seccionActualKey)">Quitar imagen de fondo de esta sección</button>
              <button type="button" class="btn btn-sec" style="font-size:12px;padding:6px 10px;" onclick="copiarGeneralASeccion()">Copiar colores/fuentes generales aquí</button>
            </div>

            <label style="margin-top:12px;">Vista previa en vivo de la sección seleccionada:</label>
            <div id="secPreviewBox" class="preview-sec">
              <div id="secPreviewTit" style="font-size:22px;font-weight:700;margin-bottom:4px;">Título de prueba</div>
              <div id="secPreviewSub" style="font-size:13px;opacity:0.85;margin-bottom:10px;">Subtítulo de la sección</div>
              <div id="secPreviewCard" style="padding:12px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);font-size:14px;">
                Ejemplo de tarjeta, sinopsis o texto dentro de esta sección.
              </div>
            </div>
          </div>

          <label>Reseña / Historia de la compañía (texto de La Compañía)</label>
          <textarea id="compResena" rows="5" placeholder="Escribí aquí la presentación, historia y búsqueda estética de Manijas Producciones..."></textarea>

          <h4 style="margin:14px 0 6px;color:#fbbf24;">Contacto y Redes Sociales</h4>
          <div class="row">
            <div>
              <label>Instagram</label>
              <input id="compIg" placeholder="@manijasproducciones" />
            </div>
            <div>
              <label>Facebook</label>
              <input id="compFb" placeholder="https://facebook.com/..." />
            </div>
          </div>
          <div class="row">
            <div>
              <label>YouTube</label>
              <input id="compYt" placeholder="https://youtube.com/@..." />
            </div>
            <div>
              <label>WhatsApp público de contacto</label>
              <input id="compWa" placeholder="5491155554444" />
            </div>
          </div>
          <label>Email de contacto</label>
          <input id="compEmail" placeholder="contacto@manijasproducciones.com" />

          <button class="btn" onclick="guardarPerfil()">Guardar toda la identidad, secciones y redes</button>
        </div>
      </div>

      <!-- PESTAÑA 6: INTEGRANTES -->
      <div id="tab-integrantes" class="panel">
        <div class="box">
          <h3 id="formIntTitulo" style="margin-top:0;">Agregar integrante</h3>

          <div id="editIntBanner" class="edit-banner">
            <span>✏️ Editando integrante: <strong id="editIntNombreTag"></strong></span>
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="cancelarEdicionIntegrante()">Cancelar edición</button>
          </div>

          <div class="row">
            <div>
              <label>Nombre y apellido</label>
              <input id="intNombre" placeholder="Ej: Gonzalo Gramonte" />
            </div>
            <div>
              <label>Rol en la compañía</label>
              <input id="intRol" placeholder="Ej: Dirección, Dramaturgia y Actuación" />
            </div>
          </div>

          <label>Foto de perfil (opcional)</label>
          <input id="intFoto" type="file" accept="image/*" />
          <div id="intFotoActualBox" style="display:none;margin-bottom:10px;align-items:center;gap:10px;">
            <img id="intFotoPreview" class="preview-img" style="margin:0;width:64px;height:64px;border-radius:50%;object-fit:cover;" />
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="quitarFotoIntegranteEdicion()">Quitar foto actual</button>
          </div>

          <label>Titulaciones / Formación académica (se muestra en cursiva debajo del rol)</label>
          <textarea id="intTitulos" rows="2" placeholder="Ej: Licenciado en Artes Dramáticas (UNM) · Maestrando en Teatro (UNICEN)"></textarea>

          <label>Currículum Vitae completo (texto que se abre al tocar "Ver Currículum Vitae")</label>
          <textarea id="intCv" rows="6" placeholder="Trayectoria artística, obras estrenadas, docencia, investigación, premios..."></textarea>

          <label>O adjuntar archivo Word/PDF del CV (opcional, máx. 1 MB)</label>
          <input id="intCvArchivo" type="file" accept=".pdf,.doc,.docx" />
          <div id="intArchivoActualBox" style="display:none;margin-bottom:10px;align-items:center;gap:10px;font-size:13px;color:#93c5fd;">
            <span>📄 Archivo actual: <strong id="intArchivoNombreTag"></strong></span>
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="quitarArchivoIntegranteEdicion()">Quitar archivo</button>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
            <button id="btnGuardarInt" class="btn" onclick="guardarIntegrante()">Agregar integrante</button>
            <button id="btnCancelarInt" type="button" class="btn btn-sec" style="display:none;" onclick="cancelarEdicionIntegrante()">Cancelar</button>
          </div>
        </div>

        <div class="box">
          <h3 style="margin-top:0;">Integrantes cargados</h3>
          <div id="listaIntegrantes"></div>
        </div>
      </div>

      <!-- PESTAÑA 7: ESPECTÁCULOS PRODUCIDOS -->
      <div id="tab-producidos" class="panel">
        <div class="box">
          <h3 style="margin-top:0;">Agregar espectáculo producido (archivo)</h3>
          <div class="row">
            <div>
              <label>Título de la obra</label>
              <input id="arcTitulo" placeholder="Ej: La parábola de los ciegos" />
            </div>
            <div>
              <label>Año de estreno</label>
              <input id="arcAnio" placeholder="Ej: 2025" />
            </div>
          </div>
          <label>Director / Dirección</label>
          <input id="arcDirector" placeholder="Ej: Gonzalo Gramonte" />

          <label>Sinopsis / Ficha artística</label>
          <textarea id="arcSinopsis" rows="3" placeholder="Reseña de la puesta en escena, elenco y equipo técnico..."></textarea>

          <label>Galería de fotos de la obra (podés seleccionar varias)</label>
          <input id="arcFotos" type="file" accept="image/*" multiple />

          <label>Video corto o fragmento (opcional, MP4/WebM máx. 2.5 MB)</label>
          <input id="arcVideo" type="file" accept="video/mp4,video/webm" />

          <button class="btn" onclick="agregarArchivo()">Publicar en Espectáculos Producidos</button>
        </div>

        <div class="box">
          <h3 style="margin-top:0;">Obras en archivo</h3>
          <div id="listaArchivo"></div>
        </div>
      </div>

      <!-- PESTAÑA 8: AUSPICIANTES -->
      <div id="tab-auspiciantes" class="panel">
        <div class="box">
          <h3 id="formSpTitulo" style="margin-top:0;color:#fbbf24;">Agregar auspiciante</h3>
          <p style="font-size:13px;color:#aaa;margin-top:0;">Cargá el nombre, logo, WhatsApp, dirección postal y web/Instagram. Aparecerán en la portada principal y mostrarán sus datos al hacer clic en el logo.</p>

          <div id="editSpBanner" class="edit-banner">
            <span>✏️ Editando auspiciante: <strong id="editSpNombreTag"></strong></span>
            <button type="button" class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="cancelarEdicionSponsor()">Cancelar edición</button>
          </div>

          <form id="form-sponsor">
            <div class="row">
              <div>
                <label>Nombre del comercio o auspiciante *</label>
                <input type="text" id="sp-nombre" placeholder="Ej: Parrilla El Encuentro" required />
              </div>
              <div>
                <label>WhatsApp de contacto (opcional, ej: 5493487554433)</label>
                <input type="text" id="sp-whatsapp" placeholder="Ej: 5493487554433" />
              </div>
            </div>
            <div class="row">
              <div>
                <label>Dirección postal (opcional)</label>
                <input type="text" id="sp-direccion" placeholder="Ej: Justa Lima 450, Zárate" />
              </div>
              <div>
                <label>Link a Instagram o web (opcional)</label>
                <input type="text" id="sp-link" placeholder="https://instagram.com/..." />
              </div>
            </div>
            <label id="spLogoLabel">Logo (PNG con fondo transparente o JPG liviano) *</label>
            <input type="file" id="sp-file" accept="image/*" required />
            <div id="spLogoActualBox" style="display:none;margin-bottom:10px;align-items:center;gap:10px;">
              <img id="spLogoPreview" class="preview-img" style="margin:0;max-height:56px;background:#fff;padding:4px;" />
              <span style="font-size:12px;color:#aaa;">Logo actual (subí un archivo nuevo solo si querés reemplazarlo)</span>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="submit" id="btnGuardarSponsor" class="btn">+ Agregar Auspiciante</button>
              <button type="button" id="btnCancelarSp" class="btn btn-sec" style="display:none;" onclick="cancelarEdicionSponsor()">Cancelar</button>
            </div>
          </form>
        </div>

        <div class="box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;">Auspiciantes activos</h3>
            <button type="button" class="btn btn-sec" onclick="listarSponsorsAdmin()">Actualizar</button>
          </div>
          <div id="lista-sponsors"></div>
        </div>
      </div>

      <!-- PESTAÑA 9: VISTA PREVIA DE LA WEB PÚBLICA -->
      <div id="tab-vistaprevia" class="panel">
        <div class="box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;">Vista previa de la web pública</h3>
              <span style="font-size:13px;color:#aaa;">Visualizá cómo ven la página los espectadores en computadora o celular.</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-sec" onclick="ajustarAnchoPreview('100%')">🖥️ Escritorio</button>
              <button type="button" class="btn btn-sec" onclick="ajustarAnchoPreview('390px')">📱 Celular</button>
              <button type="button" class="btn btn-blue" onclick="recargarPreviewPublica()">🔄 Actualizar vista</button>
            </div>
          </div>
          <div id="previewFrameWrap" class="preview-frame-wrap" style="max-width:100%;">
            <iframe id="iframeWebPublica" src="/"></iframe>
          </div>
        </div>
      </div>
    </main>
  </div>

  <script>
    let adminPass = sessionStorage.getItem('manijas_pass') || '';
    let html5Qr = null;
    let logoActual = '';
    let bgGlobalActual = '';
    let seccionActualKey = 'hero';

    let eventosAdminList = [];
    let reservasAdminList = [];
    let integrantesAdminList = [];
    let ventasPuertaAdminList = [];
    let gastosAdminList = [];

    let editandoEventoId = null;
    let editandoAficheActual = '';

    let editandoIntegranteId = null;
    let editandoFotoActual = '';
    let editandoArchivoNombre = '';
    let editandoArchivoData = '';

    const FUENTES_30 = [
      { nombre: 'Sistema (Sans moderna)', css: 'system-ui, -apple-system, sans-serif' },
      { nombre: 'Playfair Display (Editorial clásica)', css: "'Playfair Display', serif" },
      { nombre: 'Cormorant Garamond (Teatral elegante)', css: "'Cormorant Garamond', serif" },
      { nombre: 'Cinzel (Dramática / Clásica)', css: "'Cinzel', serif" },
      { nombre: 'Libre Baskerville (Literaria)', css: "'Libre Baskerville', serif" },
      { nombre: 'Lora (Narrativa cálida)', css: "'Lora', serif" },
      { nombre: 'Merriweather (Lectura profunda)', css: "'Merriweather', serif" },
      { nombre: 'EB Garamond (Académica / Humanista)', css: "'EB Garamond', serif" },
      { nombre: 'Crimson Text (Libro antiguo)', css: "'Crimson Text', serif" },
      { nombre: 'PT Serif (Periodística)', css: "'PT Serif', serif" },
      { nombre: 'Bitter (Serif contemporánea)', css: "'Bitter', serif" },
      { nombre: 'Alegreya (Poética / Escénica)', css: "'Alegreya', serif" },
      { nombre: 'Spectral (Ensayo literario)', css: "'Spectral', serif" },
      { nombre: 'Abril Fatface (Cartel teatral)', css: "'Abril Fatface', serif" },
      { nombre: 'Bebas Neue (Afiche alto impacto)', css: "'Bebas Neue', sans-serif" },
      { nombre: 'Anton (Titular contundente)', css: "'Anton', sans-serif" },
      { nombre: 'Oswald (Afiche condensado)', css: "'Oswald', sans-serif" },
      { nombre: 'Archivo Black (Urbana pesada)', css: "'Archivo Black', sans-serif" },
      { nombre: 'Montserrat (Geométrica limpia)', css: "'Montserrat', sans-serif" },
      { nombre: 'Poppins (Moderna redondeada)', css: "'Poppins', sans-serif" },
      { nombre: 'Raleway (Fina y sofisticada)', css: "'Raleway', sans-serif" },
      { nombre: 'Josefin Sans (Art Déco / Vintage)', css: "'Josefin Sans', sans-serif" },
      { nombre: 'Space Grotesk (Experimental)', css: "'Space Grotesk', sans-serif" },
      { nombre: 'DM Sans (Minimalista)', css: "'DM Sans', sans-serif" },
      { nombre: 'Inter (UI nítida)', css: "'Inter', sans-serif" },
      { nombre: 'Roboto (Neutra clara)', css: "'Roboto', sans-serif" },
      { nombre: 'Open Sans (Amigable)', css: "'Open Sans', sans-serif" },
      { nombre: 'Lato (Equilibrada)', css: "'Lato', sans-serif" },
      { nombre: 'Nunito (Suave)', css: "'Nunito', sans-serif" },
      { nombre: 'Fira Sans (Técnica)', css: "'Fira Sans', sans-serif" },
      { nombre: 'Source Sans 3 (Editorial limpia)', css: "'Source Sans 3', sans-serif" }
    ];

    const TEXTURAS_30 = [
      { id: 'none', nombre: 'Sin textura (Color liso)' },
      { id: 'terciopelo', nombre: '1. Telón de terciopelo rojo' },
      { id: 'terciopelo_azul', nombre: '2. Telón terciopelo azul noche' },
      { id: 'cortina_pliegue', nombre: '3. Pliegues de cortina escénica' },
      { id: 'foco_cenital', nombre: '4. Foco cenital sobre escenario' },
      { id: 'foco_cruzado', nombre: '5. Luces cruzadas cálida/fría' },
      { id: 'madera', nombre: '6. Tablas de escenario de madera' },
      { id: 'parquet', nombre: '7. Parquet de sala de ensayo' },
      { id: 'ladrillo', nombre: '8. Pared de ladrillo visto' },
      { id: 'hormigon', nombre: '9. Hormigón industrial' },
      { id: 'papel', nombre: '10. Papel de programa de mano' },
      { id: 'papel_kraft', nombre: '11. Papel kraft / cartón escénico' },
      { id: 'lienzo', nombre: '12. Lienzo de bastidor' },
      { id: 'arpillera', nombre: '13. Tela arpillera / yute' },
      { id: 'marmol', nombre: '14. Mármol sutil de foyer' },
      { id: 'metal', nombre: '15. Chapa perforada / parrilla' },
      { id: 'acustico', nombre: '16. Panel acústico de sala' },
      { id: 'grilla', nombre: '17. Grilla técnica de planta de luces' },
      { id: 'partitura', nombre: '18. Pentagrama musical' },
      { id: 'cuaderno', nombre: '19. Hoja rayada de libreto' },
      { id: 'diagonales', nombre: '20. Trama diagonal sutil' },
      { id: 'rombos', nombre: '21. Rombos arlequín' },
      { id: 'damero', nombre: '22. Damero teatral' },
      { id: 'ondas', nombre: '23. Ondas sonoras' },
      { id: 'estrellas', nombre: '24. Cielo nocturno / estrellas' },
      { id: 'carbonilla', nombre: '25. Boceto a carbonilla' },
      { id: 'bruma', nombre: '26. Máquina de humo / bruma' },
      { id: 'mosaico', nombre: '27. Mosaico clásico' },
      { id: 'rayas_finas', nombre: '28. Rayas verticales sutiles' },
      { id: 'marco_dorado', nombre: '29. Destellos dorados' }
    ];

    const SECCIONES_DEFAULT = {
      hero: { titulo: 'Teatro independiente, cuerpo y escena viva', subtitulo: 'Reservá tus entradas en segundos. La venta es compartida: cargá los nombres y emití todos juntos con un único código QR por WhatsApp.', colorFondo: '#0a0a0a', colorCard: '#151515', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: 'system-ui, -apple-system, sans-serif', fuenteCuerpo: 'system-ui, -apple-system, sans-serif', textura: 'foco_cenital', bgImage: '', overlay: 65 },
      funciones: { titulo: 'Próximas funciones', subtitulo: 'Seleccioná tu función y reservá tus entradas online.', colorFondo: '#0d0d0d', colorCard: '#161616', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: 'system-ui, -apple-system, sans-serif', fuenteCuerpo: 'system-ui, -apple-system, sans-serif', textura: 'none', bgImage: '', overlay: 75 },
      compania: { titulo: 'Sobre Manijas Producciones', subtitulo: 'Identidad, búsqueda escénica y trayectoria del grupo.', colorFondo: '#110c0c', colorCard: '#1a1414', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: "'Playfair Display', serif", fuenteCuerpo: "'Lora', serif", textura: 'terciopelo', bgImage: '', overlay: 78 },
      integrantes: { titulo: 'Quiénes integramos el grupo', subtitulo: 'Equipo artístico, dirección, actuación y producción.', colorFondo: '#0c0e12', colorCard: '#151921', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: 'system-ui, -apple-system, sans-serif', fuenteCuerpo: 'system-ui, -apple-system, sans-serif', textura: 'papel', bgImage: '', overlay: 80 },
      producidos: { titulo: 'Espectáculos producidos', subtitulo: 'Archivo de obras estrenadas, sinopsis, galería de fotos y registros audiovisuales.', colorFondo: '#0f0d0b', colorCard: '#1a1714', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: "'Cormorant Garamond', serif", fuenteCuerpo: 'system-ui, -apple-system, sans-serif', textura: 'madera', bgImage: '', overlay: 78 },
      contacto: { titulo: 'Contacto y Redes Sociales', subtitulo: 'Seguinos para enterarte de ensayos, estrenos y funciones especiales.', colorFondo: '#0a0a0a', colorCard: '#151515', colorAcento: '#fbbf24', colorTexto: '#f5f5f5', colorBoton: '#dc2626', fuenteTitulos: 'system-ui, -apple-system, sans-serif', fuenteCuerpo: 'system-ui, -apple-system, sans-serif', textura: 'none', bgImage: '', overlay: 75 }
    };

    let seccionesDraft = JSON.parse(JSON.stringify(SECCIONES_DEFAULT));

    function poblarSelectoresDiseno() {
      document.querySelectorAll('.font-selector').forEach(sel => {
        sel.innerHTML = FUENTES_30.map(f => `<option value="${f.css}">${f.nombre}</option>`).join('');
      });
      document.querySelectorAll('.tex-selector').forEach(sel => {
        sel.innerHTML = TEXTURAS_30.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('');
      });
    }
    poblarSelectoresDiseno();

    function hexToRgb(hex) {
      const clean = String(hex || '#0a0a0a').replace('#', '');
      const num = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function obtenerEstiloFondoCSS(cfg) {
      const alpha = Math.max(0, Math.min(0.95, Number(cfg.overlay ?? 70) / 100));
      const rgb = hexToRgb(cfg.colorFondo || '#0a0a0a');
      const velo = `linear-gradient(rgba(${rgb.r},${rgb.g},${rgb.b},${alpha}), rgba(${rgb.r},${rgb.g},${rgb.b},${alpha}))`;

      if (cfg.bgImage) {
        return {
          backgroundColor: cfg.colorFondo,
          backgroundImage: `${velo}, url("${cfg.bgImage}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        };
      }

      const mapaTexturas = {
        none: { img: 'none', size: 'auto', pos: '0 0' },
        terciopelo: { img: `${velo}, repeating-linear-gradient(90deg, rgba(160,15,35,0.6) 0px, rgba(50,4,12,0.8) 18px, rgba(160,15,35,0.6) 36px)`, size: 'auto', pos: '0 0' },
        terciopelo_azul: { img: `${velo}, repeating-linear-gradient(90deg, rgba(20,45,110,0.6) 0px, rgba(8,18,48,0.85) 20px, rgba(20,45,110,0.6) 40px)`, size: 'auto', pos: '0 0' },
        papel: { img: `${velo}, radial-gradient(rgba(255,245,220,0.18) 1px, transparent 0), radial-gradient(rgba(210,180,140,0.14) 1px, transparent 0)`, size: '20px 20px', pos: '0 0, 10px 10px' },
        papel_kraft: { img: `${velo}, repeating-linear-gradient(45deg, rgba(180,140,90,0.14) 0 2px, transparent 2px 6px), radial-gradient(rgba(140,100,60,0.2) 1px, transparent 0)`, size: '18px 18px', pos: '0 0' },
        ladrillo: { img: `${velo}, linear-gradient(335deg, rgba(165,65,45,0.35) 23px, transparent 23px), linear-gradient(155deg, rgba(145,55,38,0.35) 23px, transparent 23px)`, size: '58px 58px', pos: '0 2px, 4px 35px' },
        madera: { img: `${velo}, repeating-linear-gradient(0deg, rgba(130,80,38,0.35) 0px, rgba(70,40,18,0.45) 28px, rgba(15,8,4,0.65) 30px)`, size: 'auto', pos: '0 0' },
        parquet: { img: `${velo}, repeating-linear-gradient(45deg, rgba(120,75,35,0.25) 0 14px, rgba(60,35,15,0.35) 14px 28px)`, size: 'auto', pos: '0 0' },
        grilla: { img: `${velo}, linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)`, size: '30px 30px', pos: '0 0' },
        hormigon: { img: `${velo}, radial-gradient(circle at 20% 30%, rgba(255,255,255,0.12), transparent 40%), radial-gradient(circle at 80% 70%, rgba(180,180,180,0.12), transparent 45%)`, size: '140px 140px', pos: '0 0' },
        lienzo: { img: `${velo}, repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 4px)`, size: '8px 8px', pos: '0 0' },
        arpillera: { img: `${velo}, repeating-linear-gradient(45deg, rgba(190,155,100,0.15) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(190,155,100,0.15) 0 2px, transparent 2px 5px)`, size: '12px 12px', pos: '0 0' },
        marmol: { img: `${velo}, linear-gradient(125deg, transparent 35%, rgba(255,255,255,0.12) 45%, transparent 55%), linear-gradient(45deg, transparent 60%, rgba(200,200,200,0.09) 70%, transparent 80%)`, size: '260px 260px', pos: '0 0' },
        metal: { img: `${velo}, radial-gradient(rgba(255,255,255,0.18) 2px, transparent 2px)`, size: '16px 16px', pos: '0 0' },
        acustico: { img: `${velo}, linear-gradient(135deg, rgba(255,255,255,0.09) 25%, transparent 25%), linear-gradient(225deg, rgba(255,255,255,0.09) 25%, transparent 25%)`, size: '24px 24px', pos: '0 0' },
        cortina_pliegue: { img: `${velo}, repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0px, rgba(0,0,0,0.4) 12px, rgba(255,255,255,0.1) 24px)`, size: 'auto', pos: '0 0' },
        foco_cenital: { img: `${velo}, radial-gradient(ellipse at 50% 0%, rgba(255,230,150,0.45), transparent 68%)`, size: '100% 100%', pos: '0 0' },
        foco_cruzado: { img: `${velo}, radial-gradient(circle at 15% 10%, rgba(255,210,130,0.32), transparent 55%), radial-gradient(circle at 85% 10%, rgba(130,180,255,0.32), transparent 55%)`, size: '100% 100%', pos: '0 0' },
        partitura: { img: `${velo}, repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 8px, transparent 8px 26px)`, size: 'auto', pos: '0 0' },
        cuaderno: { img: `${velo}, repeating-linear-gradient(0deg, rgba(120,170,255,0.14) 0 1px, transparent 1px 28px)`, size: 'auto', pos: '0 0' },
        diagonales: { img: `${velo}, repeating-linear-gradient(-45deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 14px)`, size: 'auto', pos: '0 0' },
        rombos: { img: `${velo}, linear-gradient(45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.08) 75%)`, size: '36px 36px', pos: '0 0, 0 18px, 18px -18px, -18px 0' },
        damero: { img: `${velo}, conic-gradient(rgba(255,255,255,0.08) 90deg, transparent 90deg 180deg, rgba(255,255,255,0.08) 180deg 270deg, transparent 270deg)`, size: '44px 44px', pos: '0 0' },
        ondas: { img: `${velo}, repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08) 0 2px, transparent 2px 18px)`, size: 'auto', pos: '0 0' },
        estrellas: { img: `${velo}, radial-gradient(rgba(255,235,180,0.35) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.25) 1.5px, transparent 0)`, size: '64px 64px', pos: '0 0, 32px 32px' },
        carbonilla: { img: `${velo}, repeating-linear-gradient(115deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 5px), repeating-linear-gradient(65deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 7px)`, size: 'auto', pos: '0 0' },
        bruma: { img: `${velo}, radial-gradient(ellipse at 30% 60%, rgba(200,210,230,0.22), transparent 55%), radial-gradient(ellipse at 75% 40%, rgba(200,210,230,0.18), transparent 50%)`, size: '100% 100%', pos: '0 0' },
        mosaico: { img: `${velo}, linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.09) 1px, transparent 1px)`, size: '48px 24px', pos: '0 0' },
        rayas_finas: { img: `${velo}, repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0 1px, transparent 1px 12px)`, size: 'auto', pos: '0 0' },
        marco_dorado: { img: `${velo}, radial-gradient(circle at 0 0, rgba(251,191,36,0.22) 12px, transparent 13px), radial-gradient(circle at 100% 100%, rgba(251,191,36,0.22) 12px, transparent 13px)`, size: '48px 48px', pos: '0 0' }
      };

      const t = mapaTexturas[cfg.textura || 'none'] || mapaTexturas.none;
      return {
        backgroundColor: cfg.colorFondo,
        backgroundImage: t.img,
        backgroundSize: t.size,
        backgroundPosition: t.pos
      };
    }

    function cambiarSeccionEditor() {
      seccionActualKey = document.getElementById('secSelector').value;
      const cfg = seccionesDraft[seccionActualKey] || SECCIONES_DEFAULT[seccionActualKey];
      document.getElementById('secTitulo').value = cfg.titulo || '';
      document.getElementById('secSubtitulo').value = cfg.subtitulo || '';
      document.getElementById('secColFondo').value = cfg.colorFondo || '#0a0a0a';
      document.getElementById('secColCard').value = cfg.colorCard || '#151515';
      document.getElementById('secColAcento').value = cfg.colorAcento || '#fbbf24';
      document.getElementById('secColTexto').value = cfg.colorTexto || '#f5f5f5';
      document.getElementById('secColBoton').value = cfg.colorBoton || '#dc2626';
      document.getElementById('secFontTit').value = cfg.fuenteTitulos || 'system-ui, -apple-system, sans-serif';
      document.getElementById('secFontCuerpo').value = cfg.fuenteCuerpo || 'system-ui, -apple-system, sans-serif';
      document.getElementById('secTextura').value = cfg.textura || 'none';
      document.getElementById('secOverlay').value = cfg.overlay ?? 70;
      document.getElementById('secOvVal').textContent = cfg.overlay ?? 70;
      document.getElementById('secBgFile').value = '';
      renderVistaPreviaSeccion();
    }

    function actualizarBorradorSeccion() {
      const prev = seccionesDraft[seccionActualKey] || {};
      const ov = Number(document.getElementById('secOverlay').value);
      document.getElementById('secOvVal').textContent = ov;

      seccionesDraft[seccionActualKey] = {
        ...prev,
        titulo: document.getElementById('secTitulo').value,
        subtitulo: document.getElementById('secSubtitulo').value,
        colorFondo: document.getElementById('secColFondo').value,
        colorCard: document.getElementById('secColCard').value,
        colorAcento: document.getElementById('secColAcento').value,
        colorTexto: document.getElementById('secColTexto').value,
        colorBoton: document.getElementById('secColBoton').value,
        fuenteTitulos: document.getElementById('secFontTit').value,
        fuenteCuerpo: document.getElementById('secFontCuerpo').value,
        textura: document.getElementById('secTextura').value,
        overlay: ov
      };
      renderVistaPreviaSeccion();
    }

    async function subirBgSeccionActual(input) {
      if (!input.files || !input.files[0]) return;
      const b64 = await comprimirImagen(input.files[0], 1100, 0.72);
      seccionesDraft[seccionActualKey].bgImage = b64;
      renderVistaPreviaSeccion();
    }

    function limpiarBgSeccion(key) {
      if (key === 'global') {
        bgGlobalActual = '';
        document.getElementById('bgImgGlobal').value = '';
        alert('Imagen de fondo general quitada. Tocá "Guardar toda la identidad" para confirmar.');
        return;
      }
      if (seccionesDraft[key]) {
        seccionesDraft[key].bgImage = '';
        document.getElementById('secBgFile').value = '';
        renderVistaPreviaSeccion();
      }
    }

    function copiarGeneralASeccion() {
      document.getElementById('secColFondo').value = document.getElementById('colFondo').value;
      document.getElementById('secColCard').value = document.getElementById('colCard').value;
      document.getElementById('secColAcento').value = document.getElementById('colAcento').value;
      document.getElementById('secColTexto').value = document.getElementById('colTexto').value;
      document.getElementById('secColBoton').value = document.getElementById('colBoton').value;
      document.getElementById('secFontTit').value = document.getElementById('fontTitulos').value;
      document.getElementById('secFontCuerpo').value = document.getElementById('fontCuerpo').value;
      document.getElementById('secTextura').value = document.getElementById('texGlobal').value;
      document.getElementById('secOverlay').value = document.getElementById('ovGlobal').value;
      actualizarBorradorSeccion();
    }

    function renderVistaPreviaSeccion() {
      const cfg = seccionesDraft[seccionActualKey];
      const box = document.getElementById('secPreviewBox');
      const bg = obtenerEstiloFondoCSS(cfg);
      box.style.backgroundColor = bg.backgroundColor;
      box.style.backgroundImage = bg.backgroundImage;
      box.style.backgroundSize = bg.backgroundSize;
      box.style.backgroundPosition = bg.backgroundPosition;
      box.style.color = cfg.colorTexto;

      const tit = document.getElementById('secPreviewTit');
      tit.textContent = cfg.titulo || '(Sin título)';
      tit.style.fontFamily = cfg.fuenteTitulos;
      tit.style.color = cfg.colorAcento;

      const sub = document.getElementById('secPreviewSub');
      sub.textContent = cfg.subtitulo || '';
      sub.style.fontFamily = cfg.fuenteCuerpo;

      const card = document.getElementById('secPreviewCard');
      card.style.backgroundColor = cfg.colorCard;
      card.style.fontFamily = cfg.fuenteCuerpo;
      card.style.color = cfg.colorTexto;
    }

    async function apiAdmin(action, payload = {}) {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pass': adminPass },
        body: JSON.stringify({ action, payload })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error');
      return data;
    }

    function comprimirImagen(file, maxW = 800, quality = 0.78) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const scale = Math.min(1, maxW / img.width);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.onerror = reject;
          img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    function leerArchivoBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    async function ingresar() {
      adminPass = document.getElementById('passInput').value.trim();
      try {
        await cargarDatos();
        sessionStorage.setItem('manijas_pass', adminPass);
        document.getElementById('loginBox').style.display = 'none';
        document.getElementById('appAdmin').style.display = 'block';
        listarSponsorsAdmin();
      } catch (e) {
        document.getElementById('loginErr').textContent = e.message;
      }
    }

    function verTab(nombre, btn) {
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.getElementById('tab-' + nombre).classList.add('active');
      btn.classList.add('active');
      if (nombre === 'vistaprevia') recargarPreviewPublica();
      if (nombre === 'rendicion') {
        renderRendicion();
        cargarHistorialRendiciones();
      }
      if (nombre === 'auspiciantes') listarSponsorsAdmin();
    }

    function ajustarAnchoPreview(ancho) {
      document.getElementById('previewFrameWrap').style.maxWidth = ancho;
    }

    function recargarPreviewPublica() {
      const iframe = document.getElementById('iframeWebPublica');
      iframe.src = '/?preview=' + Date.now();
    }

    async function cargarDatos() {
      const data = await apiAdmin('getData');
      eventosAdminList = data.eventos || [];
      reservasAdminList = data.reservas || [];
      integrantesAdminList = data.integrantes || [];
      ventasPuertaAdminList = data.ventasPuerta || [];
      gastosAdminList = data.gastos || [];

      document.getElementById('cfgAlias').value = data.mpAlias || '';
      document.getElementById('cfgWa').value = data.adminWa || '';

      const p = data.perfil || {};
      logoActual = p.logo || '';
      if (logoActual) {
        const imgPrev = document.getElementById('compLogoPreview');
        imgPrev.src = logoActual;
        imgPrev.style.display = 'block';
      }

      const secSalvas = p.secciones || {};
      const g = secSalvas.global || {};
      bgGlobalActual = g.bgImage || '';
      document.getElementById('colFondo').value = g.colorFondo || '#0a0a0a';
      document.getElementById('colCard').value = g.colorCard || '#151515';
      document.getElementById('colAcento').value = g.colorAcento || '#fbbf24';
      document.getElementById('colBoton').value = g.colorBoton || '#dc2626';
      document.getElementById('colTexto').value = g.colorTexto || '#f5f5f5';
      document.getElementById('fontTitulos').value = g.fuenteTitulos || 'system-ui, -apple-system, sans-serif';
      document.getElementById('fontCuerpo').value = g.fuenteCuerpo || 'system-ui, -apple-system, sans-serif';
      document.getElementById('texGlobal').value = g.textura || 'none';
      document.getElementById('ovGlobal').value = g.overlay ?? 70;

      for (const k of Object.keys(SECCIONES_DEFAULT)) {
        seccionesDraft[k] = { ...SECCIONES_DEFAULT[k], ...(secSalvas[k] || {}) };
      }
      cambiarSeccionEditor();

      document.getElementById('compResena').value = p.resena || '';
      document.getElementById('compIg').value = p.instagram || '';
      document.getElementById('compFb').value = p.facebook || '';
      document.getElementById('compYt').value = p.youtube || '';
      document.getElementById('compWa').value = p.whatsapp || '';
      document.getElementById('compEmail').value = p.email || '';

      document.getElementById('listaEventos').innerHTML = eventosAdminList.map(ev => {
        const tituloJs = String(ev.titulo || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return `
          <div class="item">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <strong style="font-size:16px;">${ev.titulo}</strong> <span style="color:#fbbf24;font-size:13px;">(${ev.grupo || 'Manijas'})</span><br/>
                <span style="color:#aaa;font-size:13px;">${ev.fecha} ${ev.hora}hs · ${ev.sala || ev.lugar} ${ev.direccion ? '(' + ev.direccion + ')' : ''} · $${ev.precio}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>Vendidas: <strong>${ev.vendidas || 0}</strong> /</span>
                <input type="number" value="${ev.cupo}" style="width:70px;display:inline-block;margin:0;" onchange="cambiarCupo('${ev.id}', this.value)" />
                <button class="btn btn-blue" style="padding:6px 10px;font-size:13px;" onclick="editarEvento('${ev.id}')">✏️ Editar</button>
                <button class="btn btn-amber" style="padding:6px 10px;font-size:13px;" onclick="archivarYResetearEvento('${ev.id}', '${tituloJs}', 'reiniciar')">Rendición a $0</button>
                <button class="btn btn-sec" style="padding:6px 10px;font-size:13px;" onclick="archivarYResetearEvento('${ev.id}', '${tituloJs}', 'borrar')">Borrar y archivar</button>
              </div>
            </div>
          </div>
        `;
      }).join('') || '<p style="color:#888;">No hay funciones creadas. Rendición activa en $0.</p>';

      document.getElementById('listaReservas').innerHTML = reservasAdminList.map(r => `
        <div class="item">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="color:#fbbf24;">${r.codigo}</strong> · <strong>${r.nombre}</strong> (${r.telefono})<br/>
              <span style="font-size:13px;color:#bbb;">${r.eventoTitulo} (${r.eventoFecha}) · ${r.cantidad} entrada(s) · $${r.total}</span><br/>
              <span style="font-size:13px;color:#ddd;">Asistentes: ${r.asistentes.join(', ')}</span>
            </div>
            <div style="text-align:right;">
              <span class="tag ${r.estadoPago === 'pagado' ? 'tag-ok' : 'tag-pend'}">
                ${r.estadoPago === 'pagado' ? 'PAGADO' : (r.metodoPago === 'puerta' ? 'PAGA EN PUERTA' : 'PENDIENTE MP')}
              </span>
              <span class="tag ${r.ingresado ? 'tag-ok' : 'tag-pend'}">
                ${r.ingresado ? 'INGRESÓ ' + r.horaIngreso : 'NO INGRESÓ'}
              </span><br/>
              <div style="margin-top:6px;display:flex;gap:6px;justify-content:flex-end;">
                ${r.estadoPago !== 'pagado' ? `<button class="btn btn-green" style="padding:5px 10px;font-size:12px;" onclick="marcarPagado('${r.codigo}')">Marcar Pagado</button>` : ''}
                <button class="btn btn-sec" style="padding:5px 10px;font-size:12px;" onclick="borrarReserva('${r.codigo}')">Anular</button>
              </div>
            </div>
          </div>
        </div>
      `).join('') || '<p style="color:#888;">Todavía no hay reservas.</p>';

      poblarSelectoresRendicion();
      renderRendicion();
      cargarHistorialRendiciones();
      renderListaIntegrantesAdmin();

      document.getElementById('listaArchivo').innerHTML = (data.archivo || []).map(o => `
        <div class="item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <strong>${o.titulo}</strong> ${o.anio ? '(' + o.anio + ')' : ''}<br/>
              <span style="color:#aaa;font-size:13px;">Dir: ${o.director || '-'} · ${(o.fotos || []).length} foto(s) ${o.video ? '· Con video' : ''}</span>
            </div>
            <button class="btn btn-sec" onclick="borrarArchivo('${o.id}')">Eliminar</button>
          </div>
        </div>
      `).join('') || '<p style="color:#888;">No hay espectáculos cargados en archivo.</p>';
    }

    async function archivarYResetearEvento(eventoId, titulo, modo = 'borrar') {
      const msg = modo === 'reiniciar'
        ? `¿Guardar la rendición actual de "${titulo}" en el historial y volver la rendición activa a $0?`
        : `¿Borrar el evento "${titulo}", guardar su rendición en el historial y dejar la rendición activa en $0?`;
      if (!confirm(msg)) return;

      try {
        const res = await fetch('/api/borrar-evento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-pass': adminPass },
          body: JSON.stringify({ eventoId, titulo, modo, password: adminPass })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'No se pudo archivar y borrar el evento');
        await cargarDatos();
      } catch (err) {
        alert(err.message);
      }
    }

    async function cargarHistorialRendiciones() {
      const box = document.getElementById('historialRendicionesAdmin');
      if (!box) return;
      try {
        const res = await fetch('/api/rendiciones');
        if (!res.ok) return;
        const data = await res.json();
        const hist = Array.isArray(data.historial) ? data.historial : [];
        if (!hist.length) {
          box.innerHTML = '<p style="color:#888;margin:0;">Todavía no hay rendiciones archivadas.</p>';
          return;
        }
        box.innerHTML = hist.map(h => `
          <div class="item">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <strong style="color:#fbbf24;">${h.titulo || 'Evento'}</strong>
                <span style="color:#aaa;font-size:12px;">(${h.fecha || ''} ${h.hora || ''}) · ${h.accion || 'Archivado'}</span><br/>
                <span style="font-size:13px;">
                  Acreditado MP: <strong style="color:#4ade80;">$${Number(h.totalAcreditadoMp || 0).toLocaleString('es-AR')}</strong> ·
                  Total bruto: <strong>$${Number(h.totalBruto || 0).toLocaleString('es-AR')}</strong> ·
                  Entradas: <strong>${Number(h.entradasVendidas || 0)}</strong> ·
                  Rendición activa actual: <strong>$0</strong>
                </span>
              </div>
              <span style="font-size:12px;color:#9ca3af;">
                ${h.archivadoEn ? new Date(h.archivadoEn).toLocaleString('es-AR') : ''}
              </span>
            </div>
          </div>
        `).join('');
      } catch (_) {}
    }

    function poblarSelectoresRendicion() {
      const selFiltro = document.getElementById('rendFiltroEvento');
      const valPrev = selFiltro.value || 'todas';
      const optsFunciones = eventosAdminList.map(ev => `<option value="${ev.id}">${ev.titulo} · ${ev.fecha} (${ev.hora}hs)</option>`).join('');

      selFiltro.innerHTML = '<option value="todas">Todas las funciones (' + eventosAdminList.length + ')</option>' + optsFunciones;
      if ([...selFiltro.options].some(o => o.value === valPrev)) selFiltro.value = valPrev;

      const selPuerta = document.getElementById('puertaEventoId');
      selPuerta.innerHTML = optsFunciones || '<option value="">Creá una función primero</option>';
      autocompletarPrecioPuerta();

      const optsConGeneral = '<option value="general">General / Compañía</option>' + optsFunciones;
      document.getElementById('gastoGenEventoId').innerHTML = optsConGeneral;
      document.getElementById('gastoInstEventoId').innerHTML = optsConGeneral;
    }

    function autocompletarPrecioPuerta() {
      const id = document.getElementById('puertaEventoId').value;
      const ev = eventosAdminList.find(e => e.id === id);
      if (ev) {
        document.getElementById('puertaPrecio').value = ev.precio || 0;
      }
    }

    async function agregarVentaPuerta() {
      const eventoId = document.getElementById('puertaEventoId').value;
      const cantidad = Number(document.getElementById('puertaCantidad').value);
      const precioUnitario = Number(document.getElementById('puertaPrecio').value);
      const nota = document.getElementById('puertaNota').value.trim();
      const descontarCupo = document.getElementById('puertaDescontarCupo').checked;

      if (!eventoId) return alert('Seleccioná una función.');
      if (!cantidad || cantidad <= 0) return alert('Ingresá la cantidad de entradas vendidas en puerta.');

      await apiAdmin('addVentaPuerta', {
        eventoId,
        cantidad,
        precioUnitario,
        nota: nota || 'Venta en puerta',
        descontarCupo
      });

      document.getElementById('puertaCantidad').value = '';
      document.getElementById('puertaNota').value = '';
      await cargarDatos();
    }

    async function borrarVentaPuerta(id) {
      if (!confirm('¿Eliminar este registro de venta en puerta?')) return;
      await apiAdmin('deleteVentaPuerta', { id });
      await cargarDatos();
    }

    async function agregarGastoGeneral() {
      const eventoId = document.getElementById('gastoGenEventoId').value || 'general';
      const concepto = document.getElementById('gastoGenConcepto').value.trim();
      const monto = Number(document.getElementById('gastoGenMonto').value);

      if (!concepto) return alert('Escribí el detalle del gasto general.');
      if (!monto || monto <= 0) return alert('Ingresá un monto válido.');

      const ev = eventosAdminList.find(e => e.id === eventoId);
      const eventoTitulo = ev ? `${ev.titulo} (${ev.fecha})` : 'General / Compañía';

      await apiAdmin('addGasto', {
        eventoId,
        eventoTitulo,
        tipoGasto: 'general',
        entidad: 'Gasto General',
        concepto,
        monto
      });

      document.getElementById('gastoGenConcepto').value = '';
      document.getElementById('gastoGenMonto').value = '';
      await cargarDatos();
    }

    async function agregarGastoInstitucional() {
      const eventoId = document.getElementById('gastoInstEventoId').value || 'general';
      const entidad = document.getElementById('gastoInstEntidad').value;
      const monto = Number(document.getElementById('gastoInstMonto').value);
      const detalle = document.getElementById('gastoInstDetalle').value.trim();

      if (!monto || monto <= 0) return alert('Ingresá el monto del gasto institucional.');

      const ev = eventosAdminList.find(e => e.id === eventoId);
      const eventoTitulo = ev ? `${ev.titulo} (${ev.fecha})` : 'General / Compañía';
      const concepto = detalle ? `${entidad} — ${detalle}` : entidad;

      await apiAdmin('addGasto', {
        eventoId,
        eventoTitulo,
        tipoGasto: 'institucional',
        entidad,
        concepto,
        monto
      });

      document.getElementById('gastoInstMonto').value = '';
      document.getElementById('gastoInstDetalle').value = '';
      await cargarDatos();
    }

    async function borrarGasto(id) {
      if (!confirm('¿Eliminar este gasto de la rendición?')) return;
      await apiAdmin('deleteGasto', { id });
      await cargarDatos();
    }

    function obtenerDatosFiltradosRendicion() {
      const evId = document.getElementById('rendFiltroEvento').value || 'todas';
      const estPago = document.getElementById('rendFiltroPago').value || 'todos';
      const idsActivos = new Set(eventosAdminList.map(e => e.id));

      const reservas = reservasAdminList.filter(r => {
        if (!idsActivos.has(r.eventoId)) return false;
        if (evId !== 'todas' && r.eventoId !== evId) return false;
        if (estPago === 'pagado' && r.estadoPago !== 'pagado') return false;
        if (estPago === 'pendiente' && r.estadoPago === 'pagado') return false;
        return true;
      });

      const ventasPuerta = ventasPuertaAdminList.filter(v => {
        if (!idsActivos.has(v.eventoId)) return false;
        if (evId !== 'todas' && v.eventoId !== evId) return false;
        if (estPago === 'pendiente') return false;
        return true;
      });

      const gastos = gastosAdminList.filter(g => {
        if (g.eventoId && g.eventoId !== 'general' && !idsActivos.has(g.eventoId)) return false;
        if (evId === 'todas') return true;
        return g.eventoId === evId;
      });

      return { evId, reservas, ventasPuerta, gastos };
    }

    function renderRendicion() {
      const { evId, reservas, ventasPuerta, gastos } = obtenerDatosFiltradosRendicion();
      const evSel = eventosAdminList.find(e => e.id === evId);

      document.getElementById('rendTituloImpresion').textContent = evSel
        ? `Función: ${evSel.titulo} · Fecha: ${evSel.fecha} (${evSel.hora}hs) · Sala: ${evSel.sala || evSel.lugar || '-'}`
        : 'Consolidado General de Todas las Funciones';

      const cupoTotal = evSel
        ? Number(evSel.cupo || 0)
        : eventosAdminList.reduce((acc, e) => acc + Number(e.cupo || 0), 0);

      let entradasWeb = 0;
      let montoWeb = 0;
      let montoWebCobrado = 0;
      let montoWebPendiente = 0;

      reservas.forEach(r => {
        const cant = Number(r.cantidad || 0);
        const tot = Number(r.total || 0);
        entradasWeb += cant;
        montoWeb += tot;
        if (r.estadoPago === 'pagado') montoWebCobrado += tot;
        else montoWebPendiente += tot;
      });

      let entradasPuerta = 0;
      let montoPuerta = 0;
      ventasPuerta.forEach(v => {
        entradasPuerta += Number(v.cantidad || 0);
        montoPuerta += Number(v.total || 0);
      });

      let totalGastosGenerales = 0;
      let totalGastosInstitucionales = 0;
      gastos.forEach(g => {
        const m = Number(g.monto || 0);
        if (g.tipoGasto === 'institucional') totalGastosInstitucionales += m;
        else totalGastosGenerales += m;
      });

      const totalEntradas = entradasWeb + entradasPuerta;
      const totalRecaudado = montoWeb + montoPuerta;
      const totalGastos = totalGastosGenerales + totalGastosInstitucionales;
      const dineroDisponible = totalRecaudado - totalGastos;
      const parteElenco70 = dineroDisponible * 0.70;
      const parteSala30 = dineroDisponible * 0.30;

      document.getElementById('rendKpis').innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">Total Entradas Vendidas</div>
          <div class="kpi-val">${totalEntradas}${cupoTotal ? ' / ' + cupoTotal : ''}</div>
          <div class="kpi-sub">Web: ${entradasWeb} · Puerta: ${entradasPuerta}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Recaudado Bruto</div>
          <div class="kpi-val" style="color:#4ade80;">$${totalRecaudado.toLocaleString('es-AR')}</div>
          <div class="kpi-sub">Web: $${montoWeb.toLocaleString('es-AR')} (Cobrado MP: $${montoWebCobrado.toLocaleString('es-AR')}) + Puerta: $${montoPuerta.toLocaleString('es-AR')}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Gastos Descontados</div>
          <div class="kpi-val" style="color:#f87171;">-$${totalGastos.toLocaleString('es-AR')}</div>
          <div class="kpi-sub">Grales: $${totalGastosGenerales.toLocaleString('es-AR')} · Inst.: $${totalGastosInstitucionales.toLocaleString('es-AR')}</div>
        </div>
        <div class="kpi-card" style="border-color:${dineroDisponible >= 0 ? '#22c55e' : '#ef4444'};">
          <div class="kpi-label">Dinero Disponible Neto</div>
          <div class="kpi-val" style="color:${dineroDisponible >= 0 ? '#4ade80' : '#f87171'};">$${dineroDisponible.toLocaleString('es-AR')}</div>
          <div class="kpi-sub">Recaudado menos Gastos</div>
        </div>
      `;

      document.getElementById('rendRepartoBox').innerHTML = `
        <div class="reparto-item">
          <div class="kpi-label">70% ELENCO / COMPAÑÍA</div>
          <div style="font-size:26px;font-weight:900;color:#4ade80;margin-top:4px;">$${parteElenco70.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
          <div class="kpi-sub">Sobre $${dineroDisponible.toLocaleString('es-AR')} disponibles</div>
        </div>
        <div class="reparto-item">
          <div class="kpi-label">30% SALA / TEATRO</div>
          <div style="font-size:26px;font-weight:900;color:#fbbf24;margin-top:4px;">$${parteSala30.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</div>
          <div class="kpi-sub">Sobre $${dineroDisponible.toLocaleString('es-AR')} disponibles</div>
        </div>
      `;

      document.getElementById('rendCuadroContable').innerHTML = `
        <tbody>
          <tr>
            <td><strong>(+) Recaudación por Reservas / Ventas Web</strong> (${entradasWeb} entradas)</td>
            <td style="text-align:right;">$${montoWeb.toLocaleString('es-AR')}</td>
          </tr>
          <tr>
            <td><strong>(+) Recaudación por Entradas Vendidas en Puerta</strong> (${entradasPuerta} entradas)</td>
            <td style="text-align:right;">$${montoPuerta.toLocaleString('es-AR')}</td>
          </tr>
          <tr style="background:#202020;">
            <td><strong>(=) MONTO TOTAL RECAUDADO</strong> (${totalEntradas} entradas)</td>
            <td style="text-align:right;"><strong>$${totalRecaudado.toLocaleString('es-AR')}</strong></td>
          </tr>
          <tr>
            <td><strong>(-) Gastos Generales</strong></td>
            <td style="text-align:right;color:#f87171;">-$${totalGastosGenerales.toLocaleString('es-AR')}</td>
          </tr>
          <tr>
            <td><strong>(-) Gastos Institucionales (SADAIC · CAPIF · AADI)</strong></td>
            <td style="text-align:right;color:#f87171;">-$${totalGastosInstitucionales.toLocaleString('es-AR')}</td>
          </tr>
          <tr style="background:#202020;">
            <td><strong>(=) DINERO DISPONIBLE NETO</strong></td>
            <td style="text-align:right;"><strong>$${dineroDisponible.toLocaleString('es-AR')}</strong></td>
          </tr>
          <tr>
            <td><strong>→ Corresponde 70% Elenco / Producción</strong></td>
            <td style="text-align:right;"><strong>$${parteElenco70.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</strong></td>
          </tr>
          <tr>
            <td><strong>→ Corresponde 30% Sala</strong></td>
            <td style="text-align:right;"><strong>$${parteSala30.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</strong></td>
          </tr>
        </tbody>
      `;

      document.getElementById('rendPuertaBody').innerHTML = ventasPuerta.map(v => `
        <tr>
          <td>${v.fechaCarga || '-'}</td>
          <td>${v.eventoTitulo} (${v.eventoFecha})</td>
          <td>${v.nota || 'Venta en puerta'}</td>
          <td><strong>${v.cantidad}</strong></td>
          <td>$${Number(v.precioUnitario || 0).toLocaleString('es-AR')}</td>
          <td><strong style="color:#4ade80;">$${Number(v.total || 0).toLocaleString('es-AR')}</strong></td>
          <td class="no-print"><button class="btn btn-sec" style="padding:4px 8px;font-size:12px;" onclick="borrarVentaPuerta('${v.id}')">Borrar</button></td>
        </tr>
      `).join('') || '<tr><td colspan="7" style="text-align:center;color:#888;">No hay entradas vendidas en puerta cargadas para esta selección.</td></tr>';

      document.getElementById('rendTablaBody').innerHTML = reservas.map(r => `
        <tr>
          <td><strong>${r.codigo}</strong></td>
          <td>${r.eventoTitulo} (${r.eventoFecha})</td>
          <td>${r.nombre} (${r.telefono})</td>
          <td>${r.cantidad}</td>
          <td>${r.metodoPago === 'puerta' ? 'Puerta' : 'Mercado Pago'}</td>
          <td>${r.estadoPago === 'pagado' ? 'PAGADO (ACREDITADO)' : 'PENDIENTE'}</td>
          <td>${r.ingresado ? 'SÍ (' + r.horaIngreso + ')' : 'NO'}</td>
          <td><strong>$${Number(r.total || 0).toLocaleString('es-AR')}</strong></td>
        </tr>
      `).join('') || '<tr><td colspan="8" style="text-align:center;color:#888;">No hay reservas web para el filtro seleccionado.</td></tr>';

      document.getElementById('rendGastosBody').innerHTML = gastos.map(g => `
        <tr>
          <td>${g.fecha || '-'}</td>
          <td><strong>${g.tipoGasto === 'institucional' ? '🏛️ Institucional (' + (g.entidad || 'SADAIC/CAPIF/AADI') + ')' : '💸 Gasto General'}</strong></td>
          <td>${g.eventoTitulo || 'General'}</td>
          <td>${g.concepto}</td>
          <td><strong style="color:#f87171;">-$${Number(g.monto || 0).toLocaleString('es-AR')}</strong></td>
          <td class="no-print"><button class="btn btn-sec" style="padding:4px 8px;font-size:12px;" onclick="borrarGasto('${g.id}')">Borrar</button></td>
        </tr>
      `).join('') || '<tr><td colspan="6" style="text-align:center;color:#888;">No hay gastos registrados para esta selección.</td></tr>';
    }

    function exportarRendicionCSV() {
      const { reservas, ventasPuerta, gastos } = obtenerDatosFiltradosRendicion();
      const filas = [
        ['Tipo', 'Rubro_o_Codigo', 'Funcion', 'Detalle_o_Titular', 'Cantidad', 'Importe_ARS']
      ];

      let totRec = 0;
      let totGst = 0;

      ventasPuerta.forEach(v => {
        totRec += Number(v.total || 0);
        filas.push(['INGRESO_PUERTA', 'BOLETERIA', `${v.eventoTitulo} (${v.eventoFecha})`, v.nota || 'Venta en puerta', v.cantidad, v.total]);
      });

      reservas.forEach(r => {
        totRec += Number(r.total || 0);
        filas.push(['INGRESO_WEB', r.codigo, `${r.eventoTitulo} (${r.eventoFecha})`, `${r.nombre} (${r.telefono})`, r.cantidad, r.total]);
      });

      gastos.forEach(g => {
        const m = Math.abs(Number(g.monto || 0));
        totGst += m;
        filas.push([
          g.tipoGasto === 'institucional' ? 'GASTO_INSTITUCIONAL' : 'GASTO_GENERAL',
          g.entidad || 'General',
          g.eventoTitulo || 'General',
          g.concepto,
          1,
          -m
        ]);
      });

      const disponible = totRec - totGst;
      filas.push([]);
      filas.push(['RESUMEN', 'TOTAL_RECAUDADO', '', '', '', totRec]);
      filas.push(['RESUMEN', 'TOTAL_GASTOS', '', '', '', -totGst]);
      filas.push(['RESUMEN', 'DINERO_DISPONIBLE', '', '', '', disponible]);
      filas.push(['REPARTO', '70%_ELENCO', '', '', '', (disponible * 0.70).toFixed(2)]);
      filas.push(['REPARTO', '30%_SALA', '', '', '', (disponible * 0.30).toFixed(2)]);

      const csv = '\uFEFF' + filas.map(f => f.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rendicion_manijas_' + new Date().toISOString().slice(0, 10) + '.csv';
      a.click();
      URL.revokeObjectURL(url);
    }

    function renderListaIntegrantesAdmin() {
      document.getElementById('listaIntegrantes').innerHTML = integrantesAdminList.map(i => `
        <div class="item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${i.foto ? `<img src="${i.foto}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;border:1px solid #fbbf24;" />` : ''}
              <div>
                <strong>${i.nombre}</strong> · <span style="color:#fbbf24;font-size:13px;">${i.rol}</span><br/>
                <span style="color:#aaa;font-size:12px;">${i.titulos ? 'Con titulaciones · ' : ''}${i.cv ? 'Con CV en texto ' : ''}${i.cvArchivoNombre ? '· Archivo: ' + i.cvArchivoNombre : ''}</span>
              </div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-blue" style="padding:7px 12px;font-size:13px;" onclick="editarIntegrante('${i.id}')">✏️ Editar</button>
              <button class="btn btn-sec" style="padding:7px 12px;font-size:13px;" onclick="borrarIntegrante('${i.id}')">Eliminar</button>
            </div>
          </div>
        </div>
      `).join('') || '<p style="color:#888;">No hay integrantes cargados.</p>';
    }

    function editarIntegrante(id) {
      const persona = integrantesAdminList.find(x => x.id === id);
      if (!persona) return;

      editandoIntegranteId = persona.id;
      editandoFotoActual = persona.foto || '';
      editandoArchivoNombre = persona.cvArchivoNombre || '';
      editandoArchivoData = persona.cvArchivoData || '';

      document.getElementById('formIntTitulo').textContent = 'Editar integrante';
      document.getElementById('editIntNombreTag').textContent = persona.nombre;
      document.getElementById('editIntBanner').style.display = 'flex';
      document.getElementById('btnGuardarInt').textContent = 'Guardar cambios';
      document.getElementById('btnCancelarInt').style.display = 'inline-block';

      document.getElementById('intNombre').value = persona.nombre || '';
      document.getElementById('intRol').value = persona.rol || '';
      document.getElementById('intTitulos').value = persona.titulos || '';
      document.getElementById('intCv').value = persona.cv || '';
      document.getElementById('intFoto').value = '';
      document.getElementById('intCvArchivo').value = '';

      const fotoBox = document.getElementById('intFotoActualBox');
      if (editandoFotoActual) {
        document.getElementById('intFotoPreview').src = editandoFotoActual;
        fotoBox.style.display = 'flex';
      } else {
        fotoBox.style.display = 'none';
      }

      const arcBox = document.getElementById('intArchivoActualBox');
      if (editandoArchivoNombre) {
        document.getElementById('intArchivoNombreTag').textContent = editandoArchivoNombre;
        arcBox.style.display = 'flex';
      } else {
        arcBox.style.display = 'none';
      }

      document.getElementById('tab-integrantes').scrollIntoView({ behavior: 'smooth' });
    }

    function quitarFotoIntegranteEdicion() {
      editandoFotoActual = '';
      document.getElementById('intFoto').value = '';
      document.getElementById('intFotoActualBox').style.display = 'none';
    }

    function quitarArchivoIntegranteEdicion() {
      editandoArchivoNombre = '';
      editandoArchivoData = '';
      document.getElementById('intCvArchivo').value = '';
      document.getElementById('intArchivoActualBox').style.display = 'none';
    }

    function cancelarEdicionIntegrante() {
      editandoIntegranteId = null;
      editandoFotoActual = '';
      editandoArchivoNombre = '';
      editandoArchivoData = '';

      document.getElementById('formIntTitulo').textContent = 'Agregar integrante';
      document.getElementById('editIntBanner').style.display = 'none';
      document.getElementById('btnGuardarInt').textContent = 'Agregar integrante';
      document.getElementById('btnCancelarInt').style.display = 'none';

      document.getElementById('intNombre').value = '';
      document.getElementById('intRol').value = '';
      document.getElementById('intTitulos').value = '';
      document.getElementById('intCv').value = '';
      document.getElementById('intFoto').value = '';
      document.getElementById('intCvArchivo').value = '';
      document.getElementById('intFotoActualBox').style.display = 'none';
      document.getElementById('intArchivoActualBox').style.display = 'none';
    }

    async function guardarIntegrante() {
      const nombre = document.getElementById('intNombre').value.trim();
      if (!nombre) return alert('Completá el nombre del integrante');

      const fotoInput = document.getElementById('intFoto');
      let foto = editandoIntegranteId ? editandoFotoActual : '';
      if (fotoInput.files && fotoInput.files[0]) {
        foto = await comprimirImagen(fotoInput.files[0], 500, 0.8);
      }

      const cvFileInput = document.getElementById('intCvArchivo');
      let cvArchivoNombre = editandoIntegranteId ? editandoArchivoNombre : '';
      let cvArchivoData = editandoIntegranteId ? editandoArchivoData : '';
      if (cvFileInput.files && cvFileInput.files[0]) {
        if (cvFileInput.files[0].size > 1200000) {
          return alert('El archivo del CV pesa más de 1.2 MB. Subí uno más liviano o pegá el texto.');
        }
        cvArchivoNombre = cvFileInput.files[0].name;
        cvArchivoData = await leerArchivoBase64(cvFileInput.files[0]);
      }

      const payload = {
        nombre,
        rol: document.getElementById('intRol').value.trim(),
        titulos: document.getElementById('intTitulos').value.trim(),
        cv: document.getElementById('intCv').value.trim(),
        foto,
        cvArchivoNombre,
        cvArchivoData
      };

      if (editandoIntegranteId) {
        payload.id = editandoIntegranteId;
        await apiAdmin('updateIntegrante', payload);
        cancelarEdicionIntegrante();
        alert('Datos del integrante actualizados');
      } else {
        await apiAdmin('addIntegrante', payload);
        cancelarEdicionIntegrante();
        alert('Integrante agregado');
      }

      cargarDatos();
    }

    async function borrarIntegrante(id) {
      if (!confirm('¿Eliminar este integrante?')) return;
      if (editandoIntegranteId === id) cancelarEdicionIntegrante();
      await apiAdmin('deleteIntegrante', { id });
      cargarDatos();
    }

    function editarEvento(id) {
      const ev = eventosAdminList.find(x => x.id === id);
      if (!ev) return;

      editandoEventoId = ev.id;
      editandoAficheActual = ev.afiche || '';

      document.getElementById('formEvTitulo').textContent = 'Editar función';
      document.getElementById('editEvNombreTag').textContent = ev.titulo;
      document.getElementById('editEvBanner').style.display = 'flex';
      document.getElementById('btnGuardarEv').textContent = 'Guardar cambios de función';
      document.getElementById('btnCancelarEv').style.display = 'inline-block';

      document.getElementById('evTitulo').value = ev.titulo || '';
      document.getElementById('evGrupo').value = ev.grupo || 'Manijas Producciones';
      document.getElementById('evDirector').value = ev.director || '';
      document.getElementById('evSinopsis').value = ev.sinopsis || '';
      document.getElementById('evWeb').value = ev.web || '';
      document.getElementById('evIg').value = ev.instagram || '';
      document.getElementById('evFb').value = ev.facebook || '';
      document.getElementById('evAlt').value = ev.alternativa || '';
      document.getElementById('evFecha').value = ev.fecha || '';
      document.getElementById('evHora').value = ev.hora || '';
      document.getElementById('evSala').value = ev.sala || ev.lugar || '';
      document.getElementById('evDireccion').value = ev.direccion || '';
      document.getElementById('evCiudad').value = ev.ciudad || '';
      document.getElementById('evMapsUrl').value = ev.mapsUrl || '';
      document.getElementById('evPrecio').value = ev.precio || '';
      document.getElementById('evCupo').value = ev.cupo || '';
      document.getElementById('evAfiche').value = '';

      const afBox = document.getElementById('evAficheActualBox');
      if (editandoAficheActual) {
        document.getElementById('evAfichePreview').src = editandoAficheActual;
        afBox.style.display = 'flex';
      } else {
        afBox.style.display = 'none';
      }

      document.getElementById('tab-eventos').scrollIntoView({ behavior: 'smooth' });
    }

    function quitarAficheEventoEdicion() {
      editandoAficheActual = '';
      document.getElementById('evAfiche').value = '';
      document.getElementById('evAficheActualBox').style.display = 'none';
    }

    function cancelarEdicionEvento() {
      editandoEventoId = null;
      editandoAficheActual = '';

      document.getElementById('formEvTitulo').textContent = 'Crear nueva función';
      document.getElementById('editEvBanner').style.display = 'none';
      document.getElementById('btnGuardarEv').textContent = 'Publicar función';
      document.getElementById('btnCancelarEv').style.display = 'none';

      ['evTitulo', 'evDirector', 'evSinopsis', 'evWeb', 'evIg', 'evFb', 'evAlt', 'evFecha', 'evHora', 'evSala', 'evDireccion', 'evCiudad', 'evMapsUrl', 'evPrecio', 'evCupo', 'evAfiche'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('evGrupo').value = 'Manijas Producciones';
      document.getElementById('evAficheActualBox').style.display = 'none';
    }

    async function guardarEvento() {
      const titulo = document.getElementById('evTitulo').value.trim();
      const fecha = document.getElementById('evFecha').value;
      const hora = document.getElementById('evHora').value;
      const precio = document.getElementById('evPrecio').value;
      const cupo = document.getElementById('evCupo').value;
      if (!titulo || !fecha || !hora || !precio || !cupo) return alert('Completá título, fecha, hora, precio y cupo');

      const aficheInput = document.getElementById('evAfiche');
      let afiche = editandoEventoId ? editandoAficheActual : '';
      if (aficheInput.files && aficheInput.files[0]) {
        afiche = await comprimirImagen(aficheInput.files[0], 800, 0.78);
      }

      const payload = {
        titulo,
        grupo: document.getElementById('evGrupo').value.trim() || 'Manijas Producciones',
        director: document.getElementById('evDirector').value.trim(),
        sinopsis: document.getElementById('evSinopsis').value.trim(),
        web: document.getElementById('evWeb').value.trim(),
        instagram: document.getElementById('evIg').value.trim(),
        facebook: document.getElementById('evFb').value.trim(),
        alternativa: document.getElementById('evAlt').value.trim(),
        fecha,
        hora,
        sala: document.getElementById('evSala').value.trim(),
        direccion: document.getElementById('evDireccion').value.trim(),
        ciudad: document.getElementById('evCiudad').value.trim(),
        mapsUrl: document.getElementById('evMapsUrl').value.trim(),
        precio,
        cupo,
        afiche
      };

      if (editandoEventoId) {
        payload.id = editandoEventoId;
        await apiAdmin('updateEvento', payload);
        cancelarEdicionEvento();
        alert('Función actualizada');
      } else {
        await apiAdmin('createEvento', payload);
        cancelarEdicionEvento();
      }
      cargarDatos();
    }

    async function guardarPerfil() {
      actualizarBorradorSeccion();
      const fileInput = document.getElementById('compLogoFile');
      let logo = logoActual;
      if (fileInput.files && fileInput.files[0]) {
        logo = await comprimirImagen(fileInput.files[0], 500, 0.85);
      }
      const bgGlobalFile = document.getElementById('bgImgGlobal');
      if (bgGlobalFile.files && bgGlobalFile.files[0]) {
        bgGlobalActual = await comprimirImagen(bgGlobalFile.files[0], 1100, 0.72);
      }

      const secciones = {
        ...seccionesDraft,
        global: {
          colorFondo: document.getElementById('colFondo').value,
          colorCard: document.getElementById('colCard').value,
          colorAcento: document.getElementById('colAcento').value,
          colorBoton: document.getElementById('colBoton').value,
          colorTexto: document.getElementById('colTexto').value,
          fuenteTitulos: document.getElementById('fontTitulos').value,
          fuenteCuerpo: document.getElementById('fontCuerpo').value,
          textura: document.getElementById('texGlobal').value,
          bgImage: bgGlobalActual,
          overlay: Number(document.getElementById('ovGlobal').value)
        }
      };

      await apiAdmin('savePerfil', {
        logo,
        secciones,
        resena: document.getElementById('compResena').value,
        instagram: document.getElementById('compIg').value.trim(),
        facebook: document.getElementById('compFb').value.trim(),
        youtube: document.getElementById('compYt').value.trim(),
        whatsapp: document.getElementById('compWa').value.trim(),
        email: document.getElementById('compEmail').value.trim()
      });
      alert('Identidad, diseño de cada sección y redes guardados correctamente');
      cargarDatos();
    }

    async function agregarArchivo() {
      const titulo = document.getElementById('arcTitulo').value.trim();
      if (!titulo) return alert('Completá el título de la obra');

      const fotosInput = document.getElementById('arcFotos');
      const fotos = [];
      if (fotosInput.files && fotosInput.files.length) {
        const maxFotos = Math.min(fotosInput.files.length, 6);
        for (let i = 0; i < maxFotos; i++) {
          fotos.push(await comprimirImagen(fotosInput.files[i], 800, 0.75));
        }
      }

      const videoInput = document.getElementById('arcVideo');
      let video = '';
      if (videoInput.files && videoInput.files[0]) {
        if (videoInput.files[0].size > 2600000) {
          return alert('El video supera 2.5 MB. Subí un clip corto más liviano.');
        }
        video = await leerArchivoBase64(videoInput.files[0]);
      }

      await apiAdmin('addArchivo', {
        titulo,
        anio: document.getElementById('arcAnio').value.trim(),
        director: document.getElementById('arcDirector').value.trim(),
        sinopsis: document.getElementById('arcSinopsis').value.trim(),
        fotos,
        video
      });
      ['arcTitulo', 'arcAnio', 'arcDirector', 'arcSinopsis', 'arcFotos', 'arcVideo'].forEach(id => document.getElementById(id).value = '');
      alert('Espectáculo publicado en el archivo');
      cargarDatos();
    }

    async function borrarArchivo(id) {
      if (!confirm('¿Eliminar esta obra del archivo?')) return;
      await apiAdmin('deleteArchivo', { id });
      cargarDatos();
    }

    async function cambiarCupo(id, cupo) {
      await apiAdmin('updateCupo', { id, cupo });
      cargarDatos();
    }

    async function borrarEvento(id) {
      const ev = eventosAdminList.find(e => e.id === id);
      await archivarYResetearEvento(id, ev?.titulo || 'Evento', 'borrar');
    }

    async function guardarConfig() {
      await apiAdmin('saveConfig', {
        mpAlias: document.getElementById('cfgAlias').value.trim(),
        adminWa: document.getElementById('cfgWa').value.trim()
      });
      alert('Configuración guardada');
    }

    async function marcarPagado(codigo) {
      await apiAdmin('marcarPagado', { codigo });
      cargarDatos();
    }

    async function borrarReserva(codigo) {
      if (!confirm('¿Anular esta reserva y devolver el cupo?')) return;
      await apiAdmin('deleteReserva', { codigo });
      cargarDatos();
    }

    function iniciarCamara() {
      if (!html5Qr) html5Qr = new Html5Qrcode('reader');
      html5Qr.start({ facingMode: 'environment' }, { fps: 10, qrbox: 220 }, txt => {
        validarCodigo(txt);
      });
    }

    async function validarCodigo(codigo) {
      if (!codigo) return;
      const box = document.getElementById('resultadoScan');
      try {
        const res = await apiAdmin('validarQR', { codigo });
        if (res.ok) {
          box.innerHTML = `<div class="scan-ok"><h2 style="margin:0;">✅ ${res.motivo}</h2><p style="font-size:18px;margin:8px 0;">${res.reserva.nombre} (${res.reserva.cantidad} entradas)</p><p style="margin:0;">Asistentes: ${res.reserva.asistentes.join(', ')}</p></div>`;
        } else {
          box.innerHTML = `<div class="scan-err"><h2 style="margin:0;">⛔ ${res.motivo}</h2><p style="margin:6px 0 0;">${res.reserva ? res.reserva.nombre + ' · Ingresó: ' + res.reserva.horaIngreso : ''}</p></div>`;
        }
      } catch (e) {
        box.innerHTML = `<div class="scan-err"><h2 style="margin:0;">⛔ ${e.message}</h2></div>`;
      }
    }

    // --- GESTIÓN DE AUSPICIANTES ---
    let sponsorsAdminList = [];
    let editandoSponsorId = null;
    let editandoSponsorLogoActual = '';

    async function listarSponsorsAdmin() {
      const lista = document.getElementById('lista-sponsors');
      if (!lista) return;
      try {
        const res = await fetch('/api/sponsors');
        const data = await res.json();
        sponsorsAdminList = Array.isArray(data) ? data : [];
        if (!sponsorsAdminList.length) {
          lista.innerHTML = '<p style="color:#888;">No hay auspiciantes cargados.</p>';
          return;
        }
        lista.innerHTML = sponsorsAdminList.map(s => `
          <div class="item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:12px;">
                <img src="${s.logoUrl}" alt="${s.nombre}" style="height:48px;width:74px;object-fit:contain;background:#fff;border-radius:6px;padding:4px;" />
                <div>
                  <strong>${s.nombre}</strong><br/>
                  <span style="color:#bbb;font-size:12px;">
                    ${s.whatsapp ? '📱 ' + s.whatsapp : ''}
                    ${s.whatsapp && s.direccion ? ' · ' : ''}
                    ${s.direccion ? '📍 ' + s.direccion : ''}
                  </span>
                  ${(s.whatsapp || s.direccion) && s.link ? '<br/>' : ''}
                  ${s.link ? `<a href="${s.link}" target="_blank" rel="noopener noreferrer" style="color:#fbbf24;font-size:12px;text-decoration:none;">${s.link}</a>` : ''}
                  ${!s.whatsapp && !s.direccion && !s.link ? '<span style="color:#888;font-size:12px;">Sin datos de contacto adicionales</span>' : ''}
                </div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-blue" style="padding:7px 12px;font-size:13px;" onclick="editarSponsor('${s.id}')">✏️ Editar</button>
                <button type="button" class="btn btn-sec" style="padding:7px 12px;font-size:13px;" onclick="borrarSponsor('${s.id}')">Eliminar</button>
              </div>
            </div>
          </div>
        `).join('');
      } catch (e) {
        lista.innerHTML = '<p style="color:#f87171;">No se pudo cargar la lista de auspiciantes.</p>';
      }
    }

    function editarSponsor(id) {
      const sp = sponsorsAdminList.find(x => x.id === id);
      if (!sp) return;

      editandoSponsorId = sp.id;
      editandoSponsorLogoActual = sp.logoUrl || '';

      document.getElementById('formSpTitulo').textContent = 'Editar auspiciante';
      document.getElementById('editSpNombreTag').textContent = sp.nombre;
      document.getElementById('editSpBanner').style.display = 'flex';
      document.getElementById('btnGuardarSponsor').textContent = 'Guardar cambios';
      document.getElementById('btnCancelarSp').style.display = 'inline-block';

      document.getElementById('sp-nombre').value = sp.nombre || '';
      document.getElementById('sp-whatsapp').value = sp.whatsapp || '';
      document.getElementById('sp-direccion').value = sp.direccion || '';
      document.getElementById('sp-link').value = sp.link || '';

      const fileInput = document.getElementById('sp-file');
      fileInput.value = '';
      fileInput.required = false;
      document.getElementById('spLogoLabel').textContent = 'Reemplazar logo (opcional)';

      if (editandoSponsorLogoActual) {
        document.getElementById('spLogoPreview').src = editandoSponsorLogoActual;
        document.getElementById('spLogoActualBox').style.display = 'flex';
      } else {
        document.getElementById('spLogoActualBox').style.display = 'none';
      }

      document.getElementById('tab-auspiciantes').scrollIntoView({ behavior: 'smooth' });
    }

    function cancelarEdicionSponsor() {
      editandoSponsorId = null;
      editandoSponsorLogoActual = '';

      document.getElementById('formSpTitulo').textContent = 'Agregar auspiciante';
      document.getElementById('editSpBanner').style.display = 'none';
      document.getElementById('btnGuardarSponsor').textContent = '+ Agregar Auspiciante';
      document.getElementById('btnCancelarSp').style.display = 'none';

      document.getElementById('form-sponsor').reset();
      const fileInput = document.getElementById('sp-file');
      fileInput.required = true;
      document.getElementById('spLogoLabel').textContent = 'Logo (PNG con fondo transparente o JPG liviano) *';
      document.getElementById('spLogoActualBox').style.display = 'none';
    }

    function procesarLogoSponsor(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function(event) {
          const img = new Image();
          img.onload = function() {
            const canvas = document.createElement('canvas');
            const maxW = 300;
            const scale = Math.min(1, maxW / img.width);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/png', 0.85));
          };
          img.onerror = reject;
          img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    document.getElementById('form-sponsor').addEventListener('submit', async (e) => {
      e.preventDefault();
      const nombre = document.getElementById('sp-nombre').value.trim();
      const whatsapp = document.getElementById('sp-whatsapp').value.trim();
      const direccion = document.getElementById('sp-direccion').value.trim();
      const link = document.getElementById('sp-link').value.trim();
      const file = document.getElementById('sp-file').files[0];
      const btn = document.getElementById('btnGuardarSponsor');

      if (!nombre) return;
      if (!editandoSponsorId && !file) return;

      btn.textContent = editandoSponsorId ? 'Guardando...' : 'Subiendo logo...';
      btn.disabled = true;

      try {
        let logoUrl = editandoSponsorLogoActual;
        if (file) {
          logoUrl = await procesarLogoSponsor(file);
        }

        const method = editandoSponsorId ? 'PUT' : 'POST';
        const body = editandoSponsorId
          ? { id: editandoSponsorId, nombre, logoUrl, link, whatsapp, direccion }
          : { nombre, logoUrl, link, whatsapp, direccion };

        const res = await fetch('/api/sponsors', {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminPass}`
          },
          body: JSON.stringify(body)
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'No autorizado');
        }

        cancelarEdicionSponsor();
        listarSponsorsAdmin();
      } catch (err) {
        alert('Error al guardar auspiciante: ' + err.message);
      } finally {
        btn.textContent = editandoSponsorId ? 'Guardar cambios' : '+ Agregar Auspiciante';
        btn.disabled = false;
      }
    });

    async function borrarSponsor(id) {
      if (!confirm('¿Eliminar este auspiciante?')) return;
      if (editandoSponsorId === id) cancelarEdicionSponsor();
      const res = await fetch(`/api/sponsors?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminPass}` }
      });
      if (!res.ok) return alert('Error al eliminar el auspiciante.');
      listarSponsorsAdmin();
    }

    if (adminPass) {
      document.getElementById('passInput').value = adminPass;
      ingresar();
    }
  </script>
</body>
</html>
