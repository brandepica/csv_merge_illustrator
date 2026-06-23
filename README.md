# CSV Mail Merge para Adobe Illustrator

Aplica automáticamente una lista de nombres (y puestos) desde un archivo CSV a un diseño master en Illustrator, generando un PDF individual por cada persona.

---

## ¿Qué necesitas?

- Adobe Illustrator (CS6 o superior)
- Un archivo `.ai` con tu diseño master
- Una lista en formato `.csv` (Excel → Guardar como → CSV UTF-8)

---

## Preparar el archivo .ai

En el panel **Capas**, nombra el layer de cada caja de texto así:

| Layer | Contenido |
|---|---|
| `{{NOMBRE}}` | Nombre de la persona |
| `{{PUESTO}}` | Puesto o cargo (opcional) |

Si solo necesitas nombres, basta con tener el layer `{{NOMBRE}}`.

---

## Usar el script

1. Descarga `csv_merge_illustrator.jsx`
2. En Illustrator: **Archivo → Scripts → Otro script…**
3. Selecciona el archivo `.jsx`
4. Sigue las instrucciones en pantalla

Los PDFs se guardan automáticamente en una carpeta llamada `PDF_Merge` junto a tu archivo `.ai`.

---

## Formato del CSV

```
Nombre,Puesto
Valentina Cisneros,Coordinadora de Moda Intergaláctica
Rodrigo Fuentes,Subdirector de Sueños Corporativos
```

- La primera fila es el encabezado y se ignora
- La columna B (Puesto) es opcional
- Funciona con separador coma `,` o punto y coma `;`

---

Autor: Alejandro Sánchez, director de arte en Brandépica. Junio 2026
