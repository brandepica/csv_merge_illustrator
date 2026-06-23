/**
 * CSV Mail Merge para Adobe Illustrator
 * ======================================
 * Estrategia: genera un PDF por cada fila del CSV,
 * luego los une en un PDF multipágina final.
 *
 * Nombra el layer que contiene tu caja de texto:
 *   {{NOMBRE}}  ← para el nombre
 *   {{PUESTO}}  ← para el puesto (opcional)
 *
 * CSV: primera fila = encabezados | col A: nombre | col B: puesto (opcional)
 * IMPORTANTE: Guarda el .ai antes de correr el script.
 */

function trim(str) { return str.replace(/^\s+|\s+$/g, ""); }

function parseCSV(text) {
    var sep = (text.indexOf(";") !== -1) ? ";" : ",";
    var lines = text.split(/\r\n|\r|\n/);
    var rows = [];
    for (var i = 1; i < lines.length; i++) {
        var line = trim(lines[i]);
        if (line === "") continue;
        var cols = line.split(sep);
        rows.push({
            nombre: cols[0] ? trim(cols[0]) : "",
            puesto: cols[1] ? trim(cols[1]) : ""
        });
    }
    return rows;
}

function readFile(file) {
    file.encoding = "UTF-8";
    file.open("r");
    var content = file.read();
    file.close();
    return content;
}

function firstTextFrameIn(container) {
    var items = container.pageItems;
    for (var i = 0; i < items.length; i++) {
        if (items[i].typename === "TextFrame") return items[i];
        if (items[i].typename === "GroupItem") {
            var f = firstTextFrameIn(items[i]);
            if (f) return f;
        }
    }
    return null;
}

function findLayerByName(layers, name) {
    for (var i = 0; i < layers.length; i++) {
        if (layers[i].name === name) return layers[i];
        if (layers[i].layers && layers[i].layers.length > 0) {
            var f = findLayerByName(layers[i].layers, name);
            if (f) return f;
        }
    }
    return null;
}

function sanitizeFilename(str) {
    return str.replace(/[\/\\:*?"<>|]/g, "_").replace(/\s+/g, "_");
}

function main() {
    var doc = app.activeDocument;

    var nLayer = findLayerByName(doc.layers, "{{NOMBRE}}");
    var pLayer = findLayerByName(doc.layers, "{{PUESTO}}");

    var hasNombre = (nLayer !== null);
    var hasPuesto = (pLayer !== null);

    if (!hasNombre && !hasPuesto) {
        alert("No se encontraron layers llamados {{NOMBRE}} o {{PUESTO}}.\n\nRevisa los nombres en el panel Capas.");
        return;
    }

    alert("Selecciona tu archivo de lista en formato CSV.\n(Exportado desde Excel: Guardar como → CSV UTF-8)");

    var csvFile = File.openDialog("Selecciona tu archivo CSV de datos", "*.csv,*.txt", false);
    if (!csvFile) return;

    var rows = parseCSV(readFile(csvFile));
    if (rows.length === 0) {
        alert("El CSV no contiene filas de datos.");
        return;
    }

    var msg = "Se procesarán " + rows.length + " filas.\n";
    msg += "Detectado: " + (hasNombre ? "{{NOMBRE}} " : "") + (hasPuesto ? "{{PUESTO}}" : "") + "\n\n";
    msg += "Se generará un PDF por persona en una carpeta 'PDF_Merge'\njunto al archivo .ai\n\n¿Continuar?";
    if (!confirm(msg)) return;

    // Obtener TextFrames del master
    var nFrame = hasNombre ? firstTextFrameIn(nLayer) : null;
    var pFrame = hasPuesto ? firstTextFrameIn(pLayer) : null;

    // Guardar textos originales del master para restaurar al final
    var origNombre = nFrame ? nFrame.contents : "";
    var origPuesto = pFrame ? pFrame.contents : "";

    // Carpeta de salida
    var outputFolder = new Folder(doc.fullName.path + "/PDF_Merge");
    if (!outputFolder.exists) outputFolder.create();

    // Opciones PDF
    var pdfOpts = new PDFSaveOptions();
    pdfOpts.compatibility       = PDFCompatibility.ACROBAT5;
    pdfOpts.generateThumbnails  = false;
    pdfOpts.preserveEditability = false;

    for (var i = 0; i < rows.length; i++) {
        var row = rows[i];

        // Aplicar textos al master
        if (nFrame) nFrame.contents = row.nombre;
        if (pFrame) pFrame.contents = row.puesto;

        // Nombre del archivo
        var label    = row.nombre !== "" ? row.nombre : "Fila_" + (i + 1);
        var filename = (i + 1 < 10 ? "0" : "") + (i + 1) + "_" + sanitizeFilename(label) + ".pdf";
        var pdfFile  = new File(outputFolder.fsName + "/" + filename);

        // Exportar PDF (solo artboard 0)
        pdfOpts.artboardRange = "1";
        doc.saveAs(pdfFile, pdfOpts);
    }

    // Restaurar textos originales en el master
    if (nFrame) nFrame.contents = origNombre;
    if (pFrame) pFrame.contents = origPuesto;

    alert("✓ Listo.\n\n" + rows.length + " PDFs generados en:\n" + outputFolder.fsName +
          "\n\nPuedes unirlos en un PDF multipágina con\nAcrobat, Preview (Mac) o cualquier combinador de PDFs.");
}

if (app.documents.length === 0) {
    alert("No hay ningún documento abierto en Illustrator.");
} else {
    main();
}
