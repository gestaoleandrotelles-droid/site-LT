/* PINPOINT: BLINDAGEM DE SERVIDOR E SMTP OK - [2026-03-31] */
import express from "express";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import cors from "cors";
import { marked } from "marked";
import dotenv from "dotenv";
import helmet from "helmet";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // --- CAMADA DE SEGURANÇA (HELMET) ---
  app.use(helmet({
    contentSecurityPolicy: false, // Desativado para facilitar integração com Google Fonts/Imagens no dev
    crossOriginEmbedderPolicy: false
  }));

  app.use(cors());
  app.use(express.json({ limit: '10kb' })); // Proteção contra ataques de negação de serviço (DoS)

  // Proxy Logo Image - Mantendo sua funcionalidade original
  app.get("/api/logo", async (req, res) => {
    try {
      const logoUrl = "https://www.leandrotelles.com.br/wp-content/uploads/2026/01/cropped-LT-MARKETING-AMARELO-DESCRITIVO-1-300x52.png";
      const response = await fetch(logoUrl);
      
      if (!response.ok) throw new Error(`Failed to fetch logo`);

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.setHeader("Content-Type", "image/png");
      res.send(buffer);
    } catch (error) {
      console.error("Error fetching logo:", error);
      res.status(500).send("Error");
    }
  });

  // Email API Route - Blindada com suas credenciais do .env
  app.post("/api/send-strategy", async (req, res) => {
    const { name, email, phone, website, objective, strategy } = req.body;

    if (!email || !strategy) {
      return res.status(400).json({ error: "Dados insuficientes" });
    }

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const htmlContent = await marked(strategy);

      const mailOptions = {
        from: `"LT Marketing" <${process.env.SMTP_USER}>`,
        to: email,
        subject: `Sua Estratégia de Crescimento - ${name}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #171717;">
            <div style="background-color: #facc15; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">LT Marketing</h1>
              <p style="margin: 5px 0 0; font-weight: bold;">Estratégia Personalizada</p>
            </div>
            <div style="padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px; background-color: #ffffff;">
              <p>Olá, <strong>${name}</strong>,</p>
              <p>Conforme solicitado, aqui está o plano estratégico inicial para <strong>${website || "seu negócio"}</strong> com foco em <strong>${objective}</strong>.</p>
              
              <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; line-height: 1.6;">
                ${htmlContent}
              </div>

              <div style="text-align: center; margin-top: 30px;">
                <a href="https://wa.me/5511999999999" style="background-color: #171717; color: #ffffff; padding: 15px 25px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">Agendar Implementação</a>
              </div>
              
              <p style="margin-top: 30px; font-size: 12px; color: #737373; text-align: center;">
                Este é um email automático enviado com segurança via LT Marketing System.
              </p>
            </div>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.status(200).json({ message: "Estratégia enviada com sucesso!" });

    } catch (error) {
      console.error("Erro no envio de e-mail:", error);
      res.status(500).json({ error: "Falha ao processar solicitação" });
    }
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, () => {
    console.log(`🚀 Servidor Seguro Rodando em http://localhost:${PORT}`);
  });
}

startServer();