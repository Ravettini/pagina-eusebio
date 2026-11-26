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
        // FIX CRÍTICO: Detectar TODAS las columnas presentes en el archivo, no solo la primera fila
        const allHeaders = new Set<string>();
        for (let i = 0; i < Math.min(100, rawData.length); i++) {
          Object.keys(rawData[i] || {}).forEach(key => allHeaders.add(key));
        }
        const headers = Array.from(allHeaders);
        
        // LÓGICA INTELIGENTE: Detecta columnas de email pero BLOQUEA explícitamente CUIL
        const emailColumnName = findEmailColumnName(rawData, headers);
        
        // VERIFICACIÓN CRÍTICA: Rechazar si detectó CUIL como columna de email
        if (emailColumnName === "CUIL" || emailColumnName.toLowerCase().includes("cuil")) {
          const availableColumns = headers.join(', ');
          const emailColumns = headers.filter(h => 
            h.toLowerCase().includes('mail') || 
            h.toLowerCase().includes('email') || 
            h.toLowerCase().includes('correo')
          );
          
          let errorMessage = `🚨 PROBLEMA DETECTADO: Se está seleccionando la columna CUIL como columna de emails.\n\n`;
          errorMessage += `📋 Columnas disponibles: ${availableColumns}\n\n`;
          errorMessage += `✅ Columnas de email encontradas: ${emailColumns.length > 0 ? emailColumns.join(', ') : 'Ninguna detectada correctamente'}\n\n`;
          errorMessage += `🔧 SOLUCIÓN: El sistema debería usar una de las columnas de email disponibles, no CUIL.`;
          
          reject(new Error(errorMessage));
          return;
        }
        
        // Extraer emails usando la columna detectada inteligentemente
        const emails = rawData.map((row: any) => String(row[emailColumnName] || "")).filter((e) => e.trim() !== "");
        
        if (emails.length > 0) {
          // Verificar si los emails extraídos parecen ser realmente emails o CUILs
          const sampleEmails = emails.slice(0, 10);
          const emailsWithAt = sampleEmails.filter(email => email.includes('@'));
          const cuilsLike = sampleEmails.filter(email => /^\d{11}$/.test(email) || /^\d{10}$/.test(email) || /^\d{9}$/.test(email));
          
          if (emailsWithAt.length === 0 && cuilsLike.length > 0) {
            
            // Construir mensaje de error detallado
            let errorMessage = `🚨 PROBLEMA CRÍTICO: Se están extrayendo CUILs en lugar de emails!\n\n`;
            errorMessage += `📊 Análisis de los primeros 10 elementos:\n`;
            errorMessage += `- Con '@': ${emailsWithAt.length}\n`;
            errorMessage += `- Parecen CUILs: ${cuilsLike.length}\n\n`;
            errorMessage += `🔍 Ejemplos extraídos (primeros 3): ${emails.slice(0, 3).join(', ')}\n\n`;
            
            // Analizar columnas disponibles
            errorMessage += `📋 Análisis de columnas:\n`;
            for (const header of headers) {
              const sampleValues = rawData.slice(0, 5).map((row: any) => String(row[header] || "")).filter(v => v.trim() !== "");
              const hasAt = sampleValues.filter(v => v.includes('@')).length;
              const hasNumbers = sampleValues.filter(v => /^\d{7,11}$/.test(v)).length;
              errorMessage += `"${header}": ${hasAt} con '@', ${hasNumbers} numéricos\n`;
            }
            
            errorMessage += `\n🔧 SOLUCIÓN: Verificar que se esté seleccionando una columna con emails (MAIL, MAIL LABORAL) y no CUIL.`;
            
            reject(new Error(errorMessage));
          }
        } else {
          // Verificar columnas disponibles
          
          // Forzar uso de columna "MAIL" si existe
          if (headers.includes("MAIL")) {
            const forcedEmails = rawData.map((row: any) => String(row["MAIL"] || "")).filter(e => e.trim() !== "");
            resolve({
              emails: forcedEmails,
              totalRows: rawData.length,
              processedRows: forcedEmails.length,
              originalData: rawData,
              emailColumnName: "MAIL"
            });
            return;
          }
          
          // Intentar con "MAIL LABORAL"
          if (headers.includes("MAIL LABORAL")) {
            const forcedEmails = rawData.map((row: any) => String(row["MAIL LABORAL"] || "")).filter(e => e.trim() !== "");
            resolve({
              emails: forcedEmails,
              totalRows: rawData.length,
              processedRows: forcedEmails.length,
              originalData: rawData,
              emailColumnName: "MAIL LABORAL"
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
  
  // Verificar nombre de columna - priorizar detección por nombre
  const documentKeywords = ["cuil", "dni", "cuit", "cedula", "cedula de identidad", "documento", "id", "legajo"];
  if (documentKeywords.some(keyword => columnLower.includes(keyword))) {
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
  const isDocumentColumn = (numericCount / totalValidEntries) > 0.8;
  
  // Columna detectada como documento por contenido
  
  return isDocumentColumn;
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
function findEmailColumnName(data: any[], allHeaders?: string[]): string {
  if (!data || data.length === 0) return "email";
  
  // Usar las headers pasadas por parámetro o detectarlas de la primera fila
  const headers = allHeaders || Object.keys(data[0] || {});
  
  // LÓGICA INTELIGENTE: Priorizar columnas de email específicas conocidas
  
  // 1. Priorizar "MAIL" (columna personal común)
  if (headers.includes("MAIL") && !headers.includes("MAIL LABORAL")) {
    return "MAIL";
  }
  
  // 2. Priorizar "MAIL LABORAL" (columna laboral común)
  if (headers.includes("MAIL LABORAL")) {
    return "MAIL LABORAL";
  }
  
  // 3. Si ambas existen, preferir "MAIL LABORAL" por ser más específico
  if (headers.includes("MAIL") && headers.includes("MAIL LABORAL")) {
    return "MAIL LABORAL";
  }
  
  // 4. Buscar cualquier columna que contenga "mail"
  const mailColumns = headers.filter(header => {
    if (!header || typeof header !== "string") return false;
    const headerLower = header.toLowerCase();
    return headerLower.includes("mail");
  });
  
  if (mailColumns.length > 0) {
    return mailColumns[0];
  }
  
  // Si no hay columnas con "mail", buscar otras columnas de email
  const emailKeywords = [
    "email", "e-mail", "correo", "correo electronico", "correo electrónico",
    "e_mail", "email_address", "direccion de correo", "dirección de correo",
    "contacto", "contact", "administrador", "usuario", "user"
  ];
  
  for (const header of headers) {
    if (header && typeof header === "string") {
      const headerLower = header.toLowerCase();
      if (emailKeywords.some(keyword => headerLower.includes(keyword))) {
        return header;
      }
    }
  }
  
  // Excluir explícitamente columnas de documentos antes del fallback
  const nonDocumentHeaders = headers.filter(header => {
    return header && typeof header === "string" && !looksLikeDocumentColumn(header, data);
  });
  
  if (nonDocumentHeaders.length > 0) {
    return nonDocumentHeaders[0];
  }
  
  // Último recurso: primera columna disponible
  return headers[0] || "email";
}

/**
 * Extrae emails de una columna de datos usando detección inteligente
 */
function extractEmailColumn(data: any[]): string[] {
  if (!data || data.length === 0) return [];

  const firstRow = data[0];
  const headers = Object.keys(firstRow);

  // FIX DIRECTO: Forzar uso de columnas de email específicas
  let emailColumnName = null;
  
  // 1. Prioridad absoluta: columna "MAIL"
  if (headers.includes("MAIL")) {
    emailColumnName = "MAIL";
  }
  // 2. Segunda prioridad: columna "MAIL LABORAL"
  else if (headers.includes("MAIL LABORAL")) {
    emailColumnName = "MAIL LABORAL";
  }
  // 3. Buscar cualquier columna con "mail"
  else {
    const mailColumns = headers.filter(h => h.toLowerCase().includes('mail'));
    if (mailColumns.length > 0) {
      emailColumnName = mailColumns[0];
    } else {
      // Usar la lógica original como último recurso
      emailColumnName = findEmailColumnName(data);
    }
  }
  
  if (emailColumnName) {
    const extracted = data.map((row) => String(row[emailColumnName] || "")).filter((e) => e.trim() !== "");
    return extracted;
  }

  return [];
}
