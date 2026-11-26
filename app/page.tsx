"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FileUpload } from "@/components/file-upload";
import { ValidationParams } from "@/components/validation-params";
import { DataTable } from "@/components/data-table";
import { LoginForm } from "@/components/login-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { processFileInFrontend } from "@/lib/file-processor";
import { normalizeEmail } from "@/lib/email-validator";

interface ValidationResult {
  valid: Array<{ email: string }>;
  invalid: Array<{ email: string; motivo: string }>;
  totalProcessed: number;
  duplicatesRemoved: number;
  debugInfo?: {
    invalidationReasons: Array<[string, number]>;
    sampleInvalidEmails: Array<{ email: string; motivo: string }>;
    totalOriginalEmails: number;
    normalizedCount: number;
  };
}

export default function HomePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [params, setParams] = useState({
    allowRoleEmails: false,
    filterNonTargetTLDs: false,
    checkMX: false,
    checkAntiquity: false,
  });
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [originalData, setOriginalData] = useState<any[]>([]);
  const [emailColumnName, setEmailColumnName] = useState<string>("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  // Verificar autenticación al cargar
  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated");
    if (auth === "true") {
      setIsAuthenticated(true);
    }
    
    // Único log visible en consola
    console.log("Creado por el equipo de datos de la GO de Observatorio y Datos");
  }, []);

  const handleLogin = (username: string, password: string) => {
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setDebugInfo(null);
  };

  const handleProcess = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const processingResult = await processFileInFrontend(file);
      
      // MOSTRAR INFORMACIÓN DE DEBUG INMEDIATAMENTE
      const preDebugInfo = {
        emailsReceived: processingResult.processedRows,
        emailColumnUsed: processingResult.emailColumnName,
        totalRows: processingResult.totalRows,
        sampleEmails: processingResult.emails.slice(0, 5),
        allHeaders: processingResult.originalData.length > 0 ? Object.keys(processingResult.originalData[0]) : []
      };
      setDebugInfo(preDebugInfo);
      
      // Verificar si aún usa CUIL (debería ser imposible ahora)
      if (processingResult.emailColumnName === "CUIL" || processingResult.emailColumnName.toLowerCase().includes("cuil")) {
        setError(`Error: Se detectó uso de columna CUIL. Esto no debería suceder.`);
      }
      
      // Verificar si se están extrayendo CUILs - CONDICIÓN MÁS SENSIBLE
      const sampleEmails = processingResult.emails.slice(0, 20);
      const emailsWithAt = sampleEmails.filter(email => email.includes('@'));
      const cuilsLike = sampleEmails.filter(email => /^\d{11}$/.test(email) || /^\d{10}$/.test(email) || /^\d{9}$/.test(email));
      
      // Si hay más CUILs que emails reales, es un problema
      if (emailsWithAt.length < cuilsLike.length && cuilsLike.length > 3) {
        const errorMsg = `🚨 PROBLEMA CRÍTICO DETECTADO: Se están extrayendo CUILs en lugar de emails!\n\n` +
          `📊 Análisis de los primeros 10 elementos:\n` +
          `- Con '@': ${emailsWithAt.length}\n` +
          `- Parecen CUILs: ${cuilsLike.length}\n\n` +
          `🔍 Ejemplos extraídos: ${sampleEmails.slice(0, 3).join(', ')}\n\n` +
          `📋 Columna utilizada: "${processingResult.emailColumnName}"\n\n` +
          `🔧 SOLUCIÓN: El sistema debería usar una columna con emails reales (MAIL, MAIL LABORAL) y no CUIL.`;
        setError(errorMsg);
        setLoading(false);
        return;
      }
      
      if (processingResult.processedRows === 0) {
        setError(`No se encontraron emails en el archivo. Columna detectada: "${processingResult.emailColumnName}". Ver información de debug arriba.`);
        setLoading(false);
        return;
      }
      
      // Enviar solo los emails extraídos al servidor con información de debug
      const debugInfo = {
        fileName: file.name,
        fileSize: file.size,
        totalRows: processingResult.totalRows,
        emailColumnName: processingResult.emailColumnName,
        timestamp: new Date().toISOString()
      };
      
      // Forzar que no use cache agregando timestamp único
      const timestamp = Date.now();
      
      const response = await fetch(`/api/validate-data?t=${timestamp}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
          "Pragma": "no-cache"
        },
        body: JSON.stringify({
          emails: processingResult.emails,
          params: params,
          debugInfo: debugInfo,
          timestamp: timestamp
        }),
      });

      if (!response.ok) {
        let errorMsg = "Error procesando el archivo";
        
        // Obtener el texto de la respuesta primero
        const responseText = await response.text();
        
        // Intentar parsearlo como JSON
        try {
          const errorData = JSON.parse(responseText);
          errorMsg = errorData.error || errorMsg;
        } catch {
          // Si no es JSON, usar el texto directo
          if (response.status === 413 || responseText.includes("too large")) {
            errorMsg = "El archivo es demasiado grande. Máximo: 10MB";
          } else if (responseText.includes("Internal Error") || response.status === 500) {
            errorMsg = "Error interno del servidor. Por favor, intentá de nuevo o probá con otro archivo.";
          } else {
            errorMsg = responseText.substring(0, 100) || errorMsg;
          }
        }
        throw new Error(errorMsg);
      }

      const data: ValidationResult = await response.json();
      setResult(data);
      setOriginalData(processingResult.originalData);
      setEmailColumnName(processingResult.emailColumnName);
      
      // Capturar información de debug para mostrar en la UI
      const uiDebugInfo = {
        emailsReceived: data.totalProcessed,
        validCount: data.valid.length,
        invalidCount: data.invalid.length,
        emailColumnUsed: processingResult.emailColumnName,
        totalRows: processingResult.totalRows,
        sampleEmails: processingResult.emails.slice(0, 3),
        validationParams: params
      };
      setDebugInfo(uiDebugInfo);
    } catch (err: any) {
      setError(err.message || "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const handleExportSplit = async (type: "valid" | "invalid", format: "xlsx" | "csv") => {
    if (!result) return;

    try {
      
      const CHUNK_SIZE = 20000;
      let dataToSplit: any[] = [];
      let baseFilename = "";

      // Si tenemos datos originales, incluir todas las columnas
      if (originalData.length > 0) {
        // Crear un mapa de emails válidos e inválidos (normalizados) para marcar los datos originales
        const validEmails = new Set(result.valid.map(item => item.email));
        const invalidEmails = new Map(result.invalid.map(item => [item.email, item.motivo]));
        
        // Usar un Set para trackear emails ya exportados (evitar duplicados)
        const exportedEmails = new Set<string>();

        if (type === "valid") {
          dataToSplit = originalData.filter(row => {
            const email = row[emailColumnName];
            if (!email) return false;
            // Normalizar el email de la fila original para hacer el match
            const normalizedEmail = normalizeEmail(String(email));
            if (validEmails.has(normalizedEmail) && !exportedEmails.has(normalizedEmail)) {
              exportedEmails.add(normalizedEmail);
              return true;
            }
            return false;
          }).map(row => ({
            ...row,
            estado_validacion: "Válido",
            fecha_validacion: new Date().toLocaleDateString("es-AR")
          }));
          baseFilename = "emails_validos";
        } else {
          dataToSplit = originalData.filter(row => {
            const email = row[emailColumnName];
            if (!email) return false;
            // Normalizar el email de la fila original para hacer el match
            const normalizedEmail = normalizeEmail(String(email));
            if (invalidEmails.has(normalizedEmail) && !exportedEmails.has(normalizedEmail)) {
              exportedEmails.add(normalizedEmail);
              return true;
            }
            return false;
          }).map(row => {
            const normalizedEmail = normalizeEmail(String(row[emailColumnName]));
            return {
              ...row,
              motivo_invalidez: invalidEmails.get(normalizedEmail),
              estado_validacion: "Inválido",
              fecha_validacion: new Date().toLocaleDateString("es-AR")
            };
          });
          baseFilename = "emails_invalidos";
        }
      } else {
        // Fallback: si no hay datos originales, usar solo los emails (comportamiento anterior)
        if (type === "valid") {
          dataToSplit = result.valid.map(item => ({ 
            email: item.email,
            estado: "Válido",
            fecha_validacion: new Date().toLocaleDateString("es-AR")
          }));
          baseFilename = "emails_validos";
        } else {
          dataToSplit = result.invalid.map(item => ({ 
            email: item.email, 
            motivo: item.motivo,
            estado: "Inválido",
            fecha_validacion: new Date().toLocaleDateString("es-AR")
          }));
          baseFilename = "emails_invalidos";
        }
      }

      const totalChunks = Math.ceil(dataToSplit.length / CHUNK_SIZE);
      
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = start + CHUNK_SIZE;
        const chunk = dataToSplit.slice(start, end);
        
        const filename = `${baseFilename}_parte_${i + 1}_de_${totalChunks}`;
        
        if (format === "csv") {
          const csvContent = exportToCSV(chunk);
          downloadFile(csvContent, `${filename}.csv`, "text/csv");
        } else {
          await exportToXLSX(chunk, `${filename}.xlsx`);
        }
        
        // Pequeña pausa entre descargas para no sobrecargar el navegador
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      alert(`Se descargaron ${totalChunks} archivos con éxito`);

    } catch (err: any) {
      alert(`Error exportando archivos divididos: ${err.message}`);
    }
  };

  const handleExportWithOriginalColumns = async (type: "valid" | "invalid" | "both", format: "xlsx" | "csv") => {
    if (!result || !originalData.length) return;

    try {
      
      // Crear un mapa de emails válidos e inválidos para marcar los datos originales
      const validEmails = new Set(result.valid.map(item => item.email));
      const invalidEmails = new Map(result.invalid.map(item => [item.email, item.motivo]));
      
      let dataToExport: any[] = [];
      let filename = "";

      // Usar un Set para trackear emails ya exportados (evitar duplicados)
      const exportedEmails = new Set<string>();

      if (type === "valid") {
        dataToExport = originalData.filter(row => {
          const email = row[emailColumnName];
          if (email && validEmails.has(email) && !exportedEmails.has(email)) {
            exportedEmails.add(email);
            return true;
          }
          return false;
        }).map(row => ({
          ...row,
          estado_validacion: "Válido",
          fecha_validacion: new Date().toLocaleDateString("es-AR")
        }));
        filename = "emails_validos_columnas_originales";
      } else if (type === "invalid") {
        dataToExport = originalData.filter(row => {
          const email = row[emailColumnName];
          if (email && invalidEmails.has(email) && !exportedEmails.has(email)) {
            exportedEmails.add(email);
            return true;
          }
          return false;
        }).map(row => ({
          ...row,
          motivo_invalidez: invalidEmails.get(row[emailColumnName]),
          estado_validacion: "Inválido",
          fecha_validacion: new Date().toLocaleDateString("es-AR")
        }));
        filename = "emails_invalidos_columnas_originales";
      } else {
        dataToExport = originalData.map(row => {
          const email = row[emailColumnName];
          if (email && validEmails.has(email) && !exportedEmails.has(email)) {
            exportedEmails.add(email);
            return {
              ...row,
              estado_validacion: "Válido",
              motivo_invalidez: "",
              fecha_validacion: new Date().toLocaleDateString("es-AR")
            };
          } else if (email && invalidEmails.has(email) && !exportedEmails.has(email)) {
            exportedEmails.add(email);
            return {
              ...row,
              estado_validacion: "Inválido",
              motivo_invalidez: invalidEmails.get(email),
              fecha_validacion: new Date().toLocaleDateString("es-AR")
            };
          }
          return null;
        }).filter(row => row !== null);
        filename = "resultado_completo_columnas_originales";
      }

      if (format === "csv") {
        const csvContent = exportToCSV(dataToExport);
        downloadFile(csvContent, `${filename}.csv`, "text/csv");
      } else {
        await exportToXLSX(dataToExport, `${filename}.xlsx`);
      }

    } catch (err: any) {
      alert(`Error exportando con columnas originales: ${err.message}`);
    }
  };

  const handleExport = async (type: "valid" | "invalid" | "both", format: "xlsx" | "csv") => {
    if (!result) return;

    try {
      // Exportar en el frontend para evitar límites de Netlify
      
      let dataToExport: any[] = [];
      let filename = "";

      if (type === "valid") {
        dataToExport = result.valid.map(item => ({ 
          email: item.email,
          estado: "Válido",
          fecha_validacion: new Date().toLocaleDateString("es-AR")
        }));
        filename = "emails_validos";
      } else if (type === "invalid") {
        dataToExport = result.invalid.map(item => ({ 
          email: item.email, 
          motivo: item.motivo,
          estado: "Inválido",
          fecha_validacion: new Date().toLocaleDateString("es-AR")
        }));
        filename = "emails_invalidos";
      } else {
        dataToExport = [
          ...result.valid.map(item => ({ 
            email: item.email, 
            estado: "Válido",
            motivo: "",
            fecha_validacion: new Date().toLocaleDateString("es-AR")
          })),
          ...result.invalid.map(item => ({ 
            email: item.email, 
            estado: "Inválido", 
            motivo: item.motivo,
            fecha_validacion: new Date().toLocaleDateString("es-AR")
          }))
        ];
        filename = "resultado_validacion_completo";
      }

      if (format === "csv") {
        // Exportar CSV en el frontend
        const csvContent = exportToCSV(dataToExport);
        downloadFile(csvContent, `${filename}.csv`, "text/csv");
      } else {
        // Exportar XLSX en el frontend
        await exportToXLSX(dataToExport, `${filename}.xlsx`);
      }

    } catch (err: any) {
      alert(`Error exportando: ${err.message}`);
    }
  };

  const exportToCSV = (data: any[]) => {
    if (data.length === 0) return "";
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map(row => headers.map(header => `"${row[header] || ""}"`).join(","))
    ];
    
    return csvRows.join("\n");
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportToXLSX = async (data: any[], filename: string) => {
    // Importar xlsx dinámicamente
    const XLSX = await import("xlsx");
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Resultados");
    
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Mostrar login si no está autenticado
  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gcba-blue">Validador de Emails</h1>
            <p className="mt-2 text-lg text-gcba-gray">
              Cargá tu lista de correos electrónicos y obtené un análisis detallado de su
              validez según los parámetros de Doppler
            </p>
            <p className="mt-1 text-sm text-gcba-cyan">
              Desarrollado por GO Observatorio y Datos
            </p>
          </div>

          {error && (
            <Card className="border-red-500 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-red-800 mb-2">🚨 Error de Procesamiento</h3>
                    <pre className="text-sm text-red-700 whitespace-pre-wrap font-mono bg-red-100 p-3 rounded border max-h-96 overflow-auto">
                      {error}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!result && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <FileUpload onFileSelect={handleFileSelect} disabled={loading} />
                {file && (
                  <Card className="mt-4">
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <Button onClick={handleProcess} disabled={loading} size="lg">
                        {loading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Procesando...
                          </>
                        ) : (
                          "Procesar lista"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
              <div>
                <ValidationParams params={params} onChange={setParams} />
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen de validación</CardTitle>
                  <CardDescription>
                    Se procesaron {result.totalProcessed} emails únicos
                    {result.duplicatesRemoved > 0 &&
                      ` (${result.duplicatesRemoved} duplicados eliminados)`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-lg bg-gcba-cyan/20 p-4">
                      <CheckCircle2 className="h-8 w-8 text-gcba-blue" />
                      <div>
                        <p className="text-2xl font-bold text-gcba-blue">
                          {result.valid.length}
                        </p>
                        <p className="text-sm text-gcba-gray">Válidos</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-gcba-yellow/20 p-4">
                      <XCircle className="h-8 w-8 text-gcba-blue" />
                      <div>
                        <p className="text-2xl font-bold text-gcba-blue">
                          {result.invalid.length}
                        </p>
                        <p className="text-sm text-gcba-gray">Inválidos</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-center">
                      <Button
                        onClick={() => handleExport("both", "xlsx")}
                        variant="default"
                        size="lg"
                      >
                        Descargar todo (XLSX)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Información de debug - OCULTA PARA EL USUARIO FINAL */}
              {false && debugInfo && (
                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-blue-800">🔍 Información de Debug</CardTitle>
                    <CardDescription className="text-blue-700">
                      Información técnica del procesamiento para diagnóstico
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong className="text-blue-800">Columna utilizada:</strong>
                        <span className="ml-2 font-mono text-blue-700">&quot;{debugInfo.emailColumnUsed}&quot;</span>
                      </div>
                      <div>
                        <strong className="text-blue-800">Total filas archivo:</strong>
                        <span className="ml-2 text-blue-700">{debugInfo.totalRows}</span>
                      </div>
                      <div>
                        <strong className="text-blue-800">Emails extraídos:</strong>
                        <span className="ml-2 text-blue-700">{debugInfo.emailsReceived}</span>
                      </div>
                      <div>
                        <strong className="text-blue-800">Emails válidos:</strong>
                        <span className="ml-2 text-blue-700">{debugInfo.validCount || 'N/A'}</span>
                      </div>
                    </div>
                    
                    {debugInfo.allHeaders && debugInfo.allHeaders.length > 0 && (
                      <div>
                        <strong className="text-blue-800">Columnas disponibles en el archivo:</strong>
                        <div className="mt-1 text-xs text-blue-600 bg-blue-100 p-2 rounded">
                          {debugInfo.allHeaders.join(', ')}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <strong className="text-blue-800">Primeros {debugInfo.sampleEmails?.length || 3} elementos extraídos:</strong>
                      <div className="mt-1 space-y-1">
                        {(debugInfo.sampleEmails || []).map((email: string, index: number) => (
                          <div key={index} className="font-mono text-xs text-blue-700 bg-blue-100 p-1 rounded">
                            {email}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Mostrar información de debug si hay problemas */}
              {result.debugInfo && result.valid.length === 0 && result.invalid.length > 0 && (
                <Card className="border-orange-200 bg-orange-50">
                  <CardHeader>
                    <CardTitle className="text-orange-800">🔍 Información de Debug</CardTitle>
                    <CardDescription className="text-orange-700">
                      Todos los emails fueron marcados como inválidos. Aquí tienes los motivos más comunes:
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-orange-800 mb-2">Motivos de invalidación (Top 5):</h4>
                      <div className="space-y-1">
                        {result.debugInfo.invalidationReasons.slice(0, 5).map(([reason, count]: [string, number], index: number) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-orange-700">{reason}</span>
                            <span className="font-mono text-orange-800">{count} emails</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {result.debugInfo.sampleInvalidEmails.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-orange-800 mb-2">Ejemplos de emails inválidos:</h4>
                        <div className="space-y-1">
                          {result.debugInfo.sampleInvalidEmails.map((item: { email: string; motivo: string }, index: number) => (
                            <div key={index} className="text-sm">
                              <span className="font-mono text-orange-700">{item.email}</span>
                              <span className="text-orange-600 ml-2">- {item.motivo}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="text-xs text-orange-600 bg-orange-100 p-2 rounded">
                      <strong>Información técnica:</strong> Se procesaron {result.debugInfo.totalOriginalEmails} emails originales, 
                      {result.debugInfo.normalizedCount} después de normalización, 
                      y {result.totalProcessed} únicos después de deduplicación.
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="pt-6">
                  <Tabs defaultValue="valid">
                    <TabsList className="grid w-full max-w-md grid-cols-2">
                      <TabsTrigger value="valid">
                        Válidos ({result.valid.length})
                      </TabsTrigger>
                      <TabsTrigger value="invalid">
                        Inválidos ({result.invalid.length})
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="valid">
                      <DataTable
                        type="valid"
                        data={result.valid}
                        onExport={(format) => handleExport("valid", format)}
                        onExportWithOriginalColumns={(format) => handleExportWithOriginalColumns("valid", format)}
                        onExportSplit={(format) => handleExportSplit("valid", format)}
                      />
                    </TabsContent>
                    <TabsContent value="invalid">
                      <DataTable
                        type="invalid"
                        data={result.invalid}
                        onExport={(format) => handleExport("invalid", format)}
                        onExportWithOriginalColumns={(format) => handleExportWithOriginalColumns("invalid", format)}
                        onExportSplit={(format) => handleExportSplit("invalid", format)}
                      />
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                    setError(null);
                    setDebugInfo(null);
                  }}
                >
                  Validar otra lista
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}


