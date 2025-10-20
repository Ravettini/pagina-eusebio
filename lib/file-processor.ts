/**
 * Procesador de archivos en el frontend para evitar límites de Netlify
 */

import * as XLSX from "xlsx";

export interface FileProcessingResult {
  emails: string[];
  totalRows: number;
  processedRows: number;
  originalData: any[];
  emailColumnName: string;
}

/**
 * Procesa un archivo Excel/CSV en el frontend y extrae emails
 */
export async function processFileInFrontend(file: File): Promise<FileProcessingResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("No se pudo leer el archivo"));
          return;
        }

        // Leer el workbook
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convertir a JSON
        const rawData = XLSX.utils.sheet_to_json(worksheet);
        
        if (!rawData || rawData.length === 0) {
          reject(new Error("El archivo no contiene datos"));
          return;
        }

        // Extraer emails y encontrar la columna de email
        console.log("Iniciando detección de columna de email...");
        console.log("Headers encontrados:", Object.keys(rawData[0] || {}));
        
        const emailColumnName = findEmailColumnName(rawData);
        console.log(`Columna de email seleccionada: "${emailColumnName}"`);
        
        // Verificar qué está pasando con la extracción
        const headers = Object.keys(rawData[0] || {});
        console.log("Todas las columnas disponibles:", headers);
        
        // Debug: mostrar contenido de cada columna
        for (let i = 0; i < Math.min(3, rawData.length); i++) {
          console.log(`Fila ${i + 1}:`, rawData[i]);
        }
        
        const emails = extractEmailColumn(rawData);
        console.log(`Emails extraídos: ${emails.length}`);
        if (emails.length > 0) {
          console.log("Primeros 3 emails:", emails.slice(0, 3));
        } else {
          console.log("ERROR: No se extrajeron emails. Verificando detección...");
          // Forzar uso de columna "MAIL" si existe
          if (headers.includes("MAIL")) {
            console.log("Forzando uso de columna MAIL...");
            const forcedEmails = rawData.map(row => String(row["MAIL"] || "")).filter(e => e.trim() !== "");
            console.log(`Emails forzados desde MAIL: ${forcedEmails.length}`);
            console.log("Primeros 3 emails forzados:", forcedEmails.slice(0, 3));
            resolve({
              emails: forcedEmails,
              totalRows: rawData.length,
              processedRows: forcedEmails.length,
              originalData: rawData,
              emailColumnName: "MAIL"
            });
            return;
          }
        }
        
        // Procesar todos los emails sin límite
        resolve({
          emails: emails,
          totalRows: rawData.length,
          processedRows: emails.length,
          originalData: rawData,
          emailColumnName: emailColumnName
        });

      } catch (error) {
        reject(new Error(`Error procesando archivo: ${error}`));
      }
    };

    reader.onerror = () => {
      reject(new Error("Error leyendo el archivo"));
    };

    reader.readAsArrayBuffer(file);
  });
}

// Función para verificar si un texto parece un email
function looksLikeEmail(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  
  const trimmed = text.trim();
  
  // Verificar que no sea muy corto (al menos debe tener usuario@dominio.extension)
  if (trimmed.length < 5) return false;
  
  // Verificar que contenga exactamente un @
  const atCount = (trimmed.match(/@/g) || []).length;
  if (atCount !== 1) return false;
  
  // Dividir en partes local y dominio
  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;
  
  const [local, domain] = parts;
  
  // Verificar que la parte local no esté vacía y no tenga caracteres problemáticos
  if (!local || local.length === 0) return false;
  
  // Verificar que el dominio tenga al menos un punto
  if (!domain.includes('.')) return false;
  
  // Verificar que el dominio no termine o empiece con punto
  if (domain.startsWith('.') || domain.endsWith('.')) return false;
  
  // Regex más robusto para emails
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(trimmed);
}

// Función para verificar si una columna parece contener CUILs, DNIs, etc.
function looksLikeDocumentColumn(columnName: string, data: any[]): boolean {
  const columnLower = columnName.toLowerCase();
  
  // Verificar nombre de columna
  const documentKeywords = ["cuil", "dni", "cuit", "cedula", "cedula de identidad", "documento", "id", "legajo"];
  if (documentKeywords.some(keyword => columnLower.includes(keyword))) {
    console.log(`Columna "${columnName}" detectada como documento por nombre (keyword: ${columnLower})`);
    return true;
  }
  
  // Analizar muestra de datos para detectar patrones de documentos
  const sampleSize = Math.min(20, data.length);
  let numericCount = 0;
  let totalValidEntries = 0;
  
  for (let i = 0; i < sampleSize; i++) {
    const row = data[i];
    if (!row || !row[columnName]) continue;
    
    const value = String(row[columnName]).trim();
    if (value) {
      totalValidEntries++;
      
      // Detectar patrones de documentos argentinos
      // CUILs: 11 dígitos, DNIs: 7-8 dígitos
      if (/^\d{7,11}$/.test(value)) {
        numericCount++;
      }
    }
  }
  
  if (totalValidEntries === 0) return false;
  
  // Si más del 80% son números de 7-11 dígitos, probablemente es una columna de documentos
  return (numericCount / totalValidEntries) > 0.8;
}

// Función para verificar si una columna contiene dominios típicos de email
function checkForEmailDomains(data: any[], columnName: string): boolean {
  if (!data || data.length === 0) return false;
  
  const sampleSize = Math.min(30, data.length);
  const commonEmailDomains = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com',
    'gob.ar', 'gmail.es', 'yahoo.es', 'hotmail.es', 'buenosaires.gob.ar',
    'gov.ar', 'edu.ar', 'arnet.com.ar', 'speedy.com.ar', 'fibertel.com.ar'
  ];
  
  let domainCount = 0;
  let totalValidEntries = 0;
  
  for (let i = 0; i < sampleSize; i++) {
    const row = data[i];
    if (!row || !row[columnName]) continue;
    
    const value = String(row[columnName]).trim();
    if (value && value.includes('@')) {
      totalValidEntries++;
      const domain = value.split('@')[1]?.toLowerCase();
      if (domain && commonEmailDomains.some(d => domain.includes(d))) {
        domainCount++;
      }
    }
  }
  
  if (totalValidEntries === 0) return false;
  
  // Si más del 30% de los valores con @ tienen dominios conocidos, probablemente es emails
  return (domainCount / totalValidEntries) > 0.3;
}

// Función para analizar una columna y calcular qué tan probable es que contenga emails
function analyzeColumnForEmails(data: any[], columnName: string): number {
  if (!data || data.length === 0) return 0;
  
  // Verificar si parece ser una columna de documentos (CUIL, DNI, etc.) y excluirla
  if (looksLikeDocumentColumn(columnName, data)) {
    return 0;
  }
  
  // Tomar una muestra de las primeras 50 filas para analizar
  const sampleSize = Math.min(50, data.length);
  const sample = data.slice(0, sampleSize);
  
  let emailCount = 0;
  let totalValidEntries = 0;
  
  for (const row of sample) {
    const value = String(row[columnName] || "").trim();
    if (value) {
      totalValidEntries++;
      if (looksLikeEmail(value)) {
        emailCount++;
      }
    }
  }
  
  if (totalValidEntries === 0) return 0;
  
  // Retornar el porcentaje de emails válidos encontrados
  return emailCount / totalValidEntries;
}

// Función para encontrar el nombre de la columna de email
function findEmailColumnName(data: any[]): string {
  if (!data || data.length === 0) return "email";
  
  const firstRow = data[0];
  const headers = Object.keys(firstRow);
  
  console.log("=== findEmailColumnName DEBUG ===");
  console.log("Headers disponibles:", headers);
  
  // FIX DIRECTO: Si existe "MAIL", usarlo directamente y excluir "CUIL"
  if (headers.includes("MAIL") && !headers.includes("CUIL")) {
    console.log("FIX DIRECTO: Usando columna MAIL");
    return "MAIL";
  }
  
  // FIX DIRECTO: Si existe "CUIL", excluirlo explícitamente
  const nonCuiHeaders = headers.filter(header => header !== "CUIL" && !header.toLowerCase().includes("cuil"));
  console.log("Headers sin CUIL:", nonCuiHeaders);
  
  // Primero: buscar columnas con nombres típicos de email
  const emailKeywords = [
    "email", "mail", "e-mail", "correo", "correo electronico", "correo electrónico",
    "e_mail", "email_address", "direccion de correo", "dirección de correo",
    "contacto", "contact", "administrador", "usuario", "user"
  ];
  
  // Priorizar columnas que claramente contengan "mail" en el nombre (excluyendo CUIL)
  const mailColumns = nonCuiHeaders.filter(header => {
    if (!header || typeof header !== "string") return false;
    const headerLower = header.toLowerCase();
    return headerLower.includes("mail");
  });
  
  // FIX DIRECTO: Si hay una columna "MAIL", usarla directamente
  if (nonCuiHeaders.includes("MAIL")) {
    console.log("FIX DIRECTO: Seleccionando columna MAIL");
    return "MAIL";
  }
  
  // Si hay columnas con "mail" en el nombre, preferirlas directamente
  if (mailColumns.length > 0) {
    console.log("Encontradas columnas con 'mail':", mailColumns);
    
    // Priorizar "MAIL" sobre "MAIL LABORAL" según tu Excel
    for (const header of mailColumns) {
      if (header && typeof header === "string") {
        const headerLower = header.toLowerCase();
        
        // Verificar que no sea una columna de documentos obvia
        if (!looksLikeDocumentColumn(header, data)) {
          console.log(`Probando columna "${header}"...`);
          
          // Para columnas con "mail", dar prioridad alta
          const emailProbability = analyzeColumnForEmails(data, header);
          console.log(`Columna "${header}": probabilidad de emails = ${(emailProbability * 100).toFixed(1)}%`);
          
          // Si tiene algún email válido o es una columna mail, usarla
          if (emailProbability > 0 || headerLower === "mail") {
            console.log(`Seleccionando columna "${header}" por nombre de email`);
            return header;
          }
        } else {
          console.log(`Columna "${header}" descartada por ser documento`);
        }
      }
    }
  }
  
  // Si no hay columnas "mail" o fallaron, buscar por keywords
  for (const header of headers) {
    if (header && typeof header === "string") {
      const headerLower = header.toLowerCase();
      if (emailKeywords.some(keyword => headerLower.includes(keyword))) {
        if (!looksLikeDocumentColumn(header, data)) {
          const emailProbability = analyzeColumnForEmails(data, header);
          console.log(`Columna "${header}": probabilidad de emails = ${(emailProbability * 100).toFixed(1)}%`);
          
          if (emailProbability > 0.1) {
            return header;
          }
        }
      }
    }
  }
  
  // Segundo: analizar todas las columnas para encontrar la que más emails válidos tenga
  let bestColumn = "";
  let bestScore = 0;
  
  console.log("Analizando todas las columnas:");
  for (const header of headers) {
    const isDocumentColumn = looksLikeDocumentColumn(header, data);
    const emailProbability = analyzeColumnForEmails(data, header);
    console.log(`  - Columna "${header}": documentos=${isDocumentColumn}, emails=${(emailProbability * 100).toFixed(1)}%`);
    
    if (!isDocumentColumn && emailProbability > bestScore) {
      bestScore = emailProbability;
      bestColumn = header;
    }
  }
  
  // Solo usar la columna si tiene al menos un 20% de emails válidos
  // Esto evita seleccionar columnas de documentos por error
  if (bestScore >= 0.2 && bestColumn) {
    return bestColumn;
  }
  
  // Si no encontramos una columna con suficientes emails válidos,
  // buscar específicamente columnas que contengan dominios típicos de email
  for (const header of headers) {
    const columnContainsEmailDomains = checkForEmailDomains(data, header);
    if (columnContainsEmailDomains) {
      return header;
    }
  }
  
  // Como último recurso, usar la primera columna solo si no parece ser de documentos
  const firstHeader = headers[0];
  if (firstHeader && !looksLikeDocumentColumn(firstHeader, data)) {
    return firstHeader;
  }
  
  // Si todo falla, buscar cualquier columna que no sea de documentos
  for (const header of headers) {
    if (!looksLikeDocumentColumn(header, data)) {
      return header;
    }
  }
  
  return headers[0] || "email";
}

/**
 * Extrae emails de una columna de datos usando detección inteligente
 */
function extractEmailColumn(data: any[]): string[] {
  if (!data || data.length === 0) return [];

  const firstRow = data[0];
  const headers = Object.keys(firstRow);

  // Usar la misma lógica de detección inteligente
  const emailColumnName = findEmailColumnName(data);
  
  if (emailColumnName) {
    return data.map((row) => String(row[emailColumnName] || "")).filter((e) => e.trim() !== "");
  }

  return [];
}
