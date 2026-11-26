import { NextRequest, NextResponse } from "next/server";
import {
  normalizeEmail,
  validateEmail,
  deduplicateEmails,
  type ValidationParams,
} from "@/lib/email-validator";

export const runtime = "nodejs";

interface ValidEmail {
  email: string;
}

interface InvalidEmail {
  email: string;
  motivo: string;
}

interface ValidationResponse {
  valid: ValidEmail[];
  invalid: InvalidEmail[];
  totalProcessed: number;
  duplicatesRemoved: number;
  debugInfo?: any;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { emails, params, debugInfo } = body;
    
    if (!emails || !Array.isArray(emails)) {
      return NextResponse.json({ error: "No se recibieron emails para validar" }, { status: 400 });
    }

    // Normalizar emails
    const normalizedEmails = emails.map((email: string) => normalizeEmail(email)).filter((e: string) => e);

    // Deduplicar
    const duplicatesRemoved = normalizedEmails.length - new Set(normalizedEmails).size;
    const uniqueEmails = deduplicateEmails(normalizedEmails);

    // Validar emails
    const validEmails: ValidEmail[] = [];
    const invalidEmails: InvalidEmail[] = [];
    
    // Estadísticas de motivos de invalidación
    const invalidationReasons: { [key: string]: number } = {};

    for (const email of uniqueEmails) {
      const result = validateEmail(email, params);

      if (result.isValid) {
        validEmails.push({ email });
      } else {
        const reason = result.reason || "Error desconocido";
        invalidEmails.push({ email, motivo: reason });
        
        // Contar motivos de invalidación
        invalidationReasons[reason] = (invalidationReasons[reason] || 0) + 1;
      }
    }
    
    // Estadísticas de invalidación (sin logs para mantener limpio)
    const sortedReasons = Object.entries(invalidationReasons)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    const response: ValidationResponse = {
      valid: validEmails,
      invalid: invalidEmails,
      totalProcessed: uniqueEmails.length,
      duplicatesRemoved,
      // Agregar información de debug para devolver al frontend
      debugInfo: {
        invalidationReasons: sortedReasons,
        sampleInvalidEmails: invalidEmails.slice(0, 3),
        totalOriginalEmails: emails.length,
        normalizedCount: normalizedEmails.length
      }
    };

    return NextResponse.json(response);
  } catch (error: any) {
    return NextResponse.json(
      { error: `Error procesando datos: ${error.message}` },
      { status: 500 }
    );
  }
}

