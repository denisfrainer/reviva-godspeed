import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

export async function POST(req: NextRequest) {
    console.log("\n=== 🕵️ AUDITORIA SANITY CHECK ===");

    // 1. CHECAGEM DE VARIÁVEIS DE AMBIENTE (BOM & Cold Start)
    const rawKey = process.env.GEMINI_API_KEY;
    console.log("-> 1. Chave carregada no momento do request?", !!rawKey);
    console.log("-> 2. Comprimento da chave:", rawKey?.length || 0);
    console.log("-> 3. Começa com 'AIza'?", rawKey?.startsWith('AIza') || false);

    // Teste de caracteres invisíveis (BOM)
    if (rawKey && !rawKey.startsWith('AIza')) {
        console.warn("⚠️ ALERTA DE BOM: A chave tem caracteres invisíveis no início!");
    }

    try {
        // Inicializar a IA DENTRO da rota garantindo que process.env esteja hidratado
        const ai = new GoogleGenAI({ apiKey: rawKey || "" });

        const body = await req.json().catch(() => ({}));
        const base64Image = body.image;
        let mimeType = body.mimeType || "image/jpeg";

        if (!base64Image) {
            console.log("-> 4. Payload rejeitado: imagem nula.");
            return NextResponse.json({ success: false, error: "Imagem ausente." }, { status: 400 });
        }

        // Extração estrita usando Regex para garantir que a string "data:..." seja removida
        // e capturar o mimeType real da imagem
        let base64Data = base64Image;
        const match = base64Data.match(/^data:(image\/[a-zA-Z0-9.-]+);base64,(.+)$/);
        
        if (match) {
            mimeType = match[1];
            base64Data = match[2];
        } else if (base64Data.includes(',')) {
            // Fallback robusto para remover o prefixo antes da primeira vírgula
            base64Data = base64Data.substring(base64Data.indexOf(',') + 1);
        }
        
        // Remove quebras de linha e espaços em branco que quebram o parser
        base64Data = base64Data.replace(/\s+/g, '');

        console.log(`-> 5. Payload Check: String limpa? ${!base64Data.startsWith('data:')}. MIME: ${mimeType}. Tamanho (chars): ${base64Data.length}`);

        console.log("-> 6. Disparando ping para Google GenAI api...");
        const startTime = performance.now();

        const response = await ai.models.generateContent({
            // ... MANTENHA O MESMO CÓDIGO AQUI ...
            model: "gemini-3.1-flash-image-preview",
            contents: [
                {
                    role: "user",
                    parts: [
                        { inlineData: { data: base64Data, mimeType: mimeType } },
                        { text: "Restore this old photo, remove noise, scratches, and sepia tones. Apply natural, vibrant, high-fidelity colorization to the entire image. Enhance facial details." }
                    ]
                }
            ],
            config: {
                responseModalities: ["IMAGE"],
                safetySettings: [
                    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_CIVIC_INTEGRITY, threshold: HarmBlockThreshold.BLOCK_NONE }
                ]
            }
        });

        const duration = ((performance.now() - startTime) / 1000).toFixed(2);
        console.log(`-> 7. Sucesso do Google em ${duration}s`);

        // 🎯 EXTRAÇÃO DA IMAGEM
        const resultPart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
        const restoredBase64 = resultPart?.inlineData?.data;

        if (!restoredBase64) throw new Error("A IA não retornou pixels. Tente outra foto.");

        return NextResponse.json({
            success: true,
            image: `data:${mimeType};base64,${restoredBase64}`,
            mimeType: mimeType
        });
    } catch (error: any) {
        console.error("[AUDITORIA 500]", error);
        return NextResponse.json(
            { success: false, error: error.message || "Erro Interno no Google" },
            { status: 500 }
        );
    }
}
