import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase projectId & databaseId (non-secret public identifiers)
let firebaseProjectId =
  process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || '';
let firebaseDatabaseId =
  process.env.VITE_FIREBASE_DATABASE_ID || process.env.FIREBASE_DATABASE_ID || '(default)';
try {
  const cfgPath = path.resolve(__dirname, '..', 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    if (parsed.projectId) firebaseProjectId = parsed.projectId;
    if (parsed.firestoreDatabaseId) firebaseDatabaseId = parsed.firestoreDatabaseId;
  }
} catch {
  // Fallback to environment variable on serverless runtimes
}

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

interface AuthenticatedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface AuthedRequest extends Request {
  user?: AuthenticatedUser;
  rawBody?: string;
}

function getAdminEmails(): Set<string> {
  const defaults = ['tutorial.cs4@gmail.com'];
  const extra = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...defaults, ...extra]);
}

async function verifyFirebaseAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication token required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token || !firebaseProjectId) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Invalid authentication configuration.' });
    return;
  }
  try {
    const { payload } = await jwtVerify(token, GOOGLE_JWKS, {
      issuer: `https://securetoken.google.com/${firebaseProjectId}`,
      audience: firebaseProjectId,
    });
    req.user = {
      uid: String(payload.sub || ''),
      email: String(payload.email || '').toLowerCase(),
      emailVerified: Boolean(payload.email_verified),
    };
    if (!req.user.uid) {
      res.status(401).json({ error: 'UNAUTHORIZED', message: 'Invalid token subject.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Token verification failed.' });
  }
}

interface RuntimeTripayConfig {
  apiKey: string;
  privateKey: string;
  merchantCode: string;
  mode: 'sandbox' | 'production';
}

// Held strictly in server-side memory (never written to Firestore, localStorage, or disk)
let runtimeTripayConfig: RuntimeTripayConfig | null = null;
let runtimeTripayUrls: { callbackUrl: string; returnUrl: string } = {
  callbackUrl: '',
  returnUrl: '',
};

function getRequestBaseUrl(_req: Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return configured.replace(/\/+$/, '');
      }
    } catch {
      // Fallback to official domain below
    }
  }
  return 'https://sapalewa.id';
}

function validateOptionalTripayUrl(raw: string): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: '' };
  if (trimmed.length > 500) {
    return { ok: false, message: 'URL maksimal 500 karakter.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, message: 'Format URL tidak valid. Gunakan https:// atau http://.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, message: 'URL hanya boleh menggunakan protokol https:// atau http://.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, message: 'URL tidak boleh mengandung kredensial username/password.' };
  }
  return { ok: true, value: trimmed.replace(/\/+$/, '') };
}

function getResolvedTripayUrls(req: Request) {
  const baseUrl = getRequestBaseUrl(req);
  const defaultCallbackUrl = `${baseUrl}/api/payment/callback`;
  const defaultReturnUrl = `${baseUrl}/dashboard/orders`;
  const envCallbackUrl = (process.env.TRIPAY_CALLBACK_URL || '').trim().replace(/\/+$/, '');
  const envReturnUrl = (process.env.TRIPAY_RETURN_URL || '').trim().replace(/\/+$/, '');
  return {
    baseUrl,
    defaultCallbackUrl,
    defaultReturnUrl,
    callbackUrl: envCallbackUrl || runtimeTripayUrls.callbackUrl || '',
    returnUrl: envReturnUrl || runtimeTripayUrls.returnUrl || '',
    effectiveCallbackUrl: envCallbackUrl || runtimeTripayUrls.callbackUrl || defaultCallbackUrl,
    effectiveReturnUrl: envReturnUrl || runtimeTripayUrls.returnUrl || defaultReturnUrl,
    urlsEnvLocked: Boolean(envCallbackUrl || envReturnUrl),
  };
}

const AdminTripayUrlsSchema = z.object({
  callbackUrl: z.string().max(500).optional().default(''),
  returnUrl: z.string().max(500).optional().default(''),
});

function requireVerifiedAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user || !req.user.emailVerified || !getAdminEmails().has(req.user.email)) {
    res.status(403).json({
      error: 'FORBIDDEN',
      message: 'Hanya Admin terverifikasi yang dapat mengakses pengaturan kredensial Tripay.',
    });
    return;
  }
  next();
}

function getTripayConfig() {
  const envApiKey = (process.env.TRIPAY_API_KEY || '').trim();
  const envPrivateKey = (process.env.TRIPAY_PRIVATE_KEY || '').trim();
  const envMerchantCode = (process.env.TRIPAY_MERCHANT_CODE || '').trim();
  const envModeRaw = (process.env.TRIPAY_MODE || '').trim().toLowerCase();
  const envComplete = Boolean(envApiKey && envPrivateKey && envMerchantCode);

  if (envComplete) {
    const mode: 'sandbox' | 'production' = envModeRaw === 'production' ? 'production' : 'sandbox';
    return {
      apiKey: envApiKey,
      privateKey: envPrivateKey,
      merchantCode: envMerchantCode,
      mode,
      baseUrl:
        mode === 'production'
          ? 'https://tripay.co.id/api'
          : 'https://tripay.co.id/api-sandbox',
      configured: true,
      source: 'env' as const,
    };
  }

  if (
    runtimeTripayConfig &&
    runtimeTripayConfig.apiKey &&
    runtimeTripayConfig.privateKey &&
    runtimeTripayConfig.merchantCode
  ) {
    const mode = runtimeTripayConfig.mode;
    return {
      apiKey: runtimeTripayConfig.apiKey,
      privateKey: runtimeTripayConfig.privateKey,
      merchantCode: runtimeTripayConfig.merchantCode,
      mode,
      baseUrl:
        mode === 'production'
          ? 'https://tripay.co.id/api'
          : 'https://tripay.co.id/api-sandbox',
      configured: true,
      source: 'cms' as const,
    };
  }

  const mode: 'sandbox' | 'production' =
    (runtimeTripayConfig?.mode || envModeRaw) === 'production' ? 'production' : 'sandbox';
  return {
    apiKey: envApiKey || runtimeTripayConfig?.apiKey || '',
    privateKey: envPrivateKey || runtimeTripayConfig?.privateKey || '',
    merchantCode: envMerchantCode || runtimeTripayConfig?.merchantCode || '',
    mode,
    baseUrl:
      mode === 'production'
        ? 'https://tripay.co.id/api'
        : 'https://tripay.co.id/api-sandbox',
    configured: false,
    source: 'none' as const,
  };
}

const AdminTripayConfigSchema = z.object({
  apiKey: z.string().max(256).optional().default(''),
  privateKey: z.string().max(256).optional().default(''),
  merchantCode: z.string().trim().min(2).max(64),
  mode: z.enum(['sandbox', 'production']),
});

function createTripaySignature(
  merchantCode: string,
  merchantRef: string,
  amount: number,
  privateKey: string,
): string {
  return crypto
    .createHmac('sha256', privateKey)
    .update(`${merchantCode}${merchantRef}${Math.round(amount)}`)
    .digest('hex');
}

function verifyTripayCallbackSignature(
  rawBody: string,
  headerSignature: string,
  privateKey: string,
): boolean {
  if (!headerSignature || !privateKey) return false;
  const computed = crypto.createHmac('sha256', privateKey).update(rawBody).digest('hex');
  const sigA = Buffer.from(computed, 'utf-8');
  const sigB = Buffer.from(headerSignature, 'utf-8');
  if (sigA.length !== sigB.length) return false;
  return crypto.timingSafeEqual(sigA, sigB);
}

const processedCallbacks = new Map<
  string,
  { status: string; reference: string; merchantRef: string; updatedAt: string }
>();

const CreatePaymentSchema = z.object({
  orderId: z.string().min(3).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  orderNumber: z.string().min(3).max(64),
  method: z.string().min(2).max(40),
  amount: z.number().int().positive().max(1_000_000_000),
  customerName: z.string().min(1).max(120),
  customerEmail: z.string().email().max(200),
  customerPhone: z.string().max(32).optional().default('081234567890'),
  orderItems: z
    .array(
      z.object({
        sku: z.string().max(64),
        name: z.string().min(1).max(160),
        price: z.number().int().nonnegative(),
        quantity: z.number().int().positive().max(50),
      }),
    )
    .min(1)
    .max(25),
});

const RefundSchema = z.object({
  orderId: z.string().min(3).max(128),
  reference: z.string().min(3).max(120),
  reason: z.string().min(3).max(500),
});

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    express.json({
      limit: '1mb',
      verify: (req: AuthedRequest, _res, buf) => {
        req.rawBody = buf.toString('utf-8');
      },
    }),
  );

  app.get('/api/payment/config', (_req: Request, res: Response) => {
    const cfg = getTripayConfig();
    res.json({
      configured: cfg.configured,
      mode: cfg.mode,
      source: cfg.source,
      requiredEnvVars: [
        'TRIPAY_API_KEY',
        'TRIPAY_PRIVATE_KEY',
        'TRIPAY_MERCHANT_CODE',
        'TRIPAY_MODE',
      ],
    });
  });

  // Admin-only masked Tripay configuration status (never returns secret values)
  app.get(
    '/api/admin/tripay-config',
    verifyFirebaseAuth,
    requireVerifiedAdmin,
    (req: AuthedRequest, res: Response) => {
      const cfg = getTripayConfig();
      const urls = getResolvedTripayUrls(req);
      res.json({
        configured: cfg.configured,
        source: cfg.source,
        mode: cfg.mode,
        merchantCode: cfg.merchantCode,
        hasApiKey: Boolean(cfg.apiKey),
        hasPrivateKey: Boolean(cfg.privateKey),
        envLocked: cfg.source === 'env',
        ...urls,
      });
    },
  );

  // Admin-only runtime Tripay callback & customer return URL settings
  app.post(
    '/api/admin/tripay-urls',
    verifyFirebaseAuth,
    requireVerifiedAdmin,
    (req: AuthedRequest, res: Response) => {
      if (getResolvedTripayUrls(req).urlsEnvLocked) {
        res.status(409).json({
          error: 'ENV_LOCKED',
          message:
            'URL Callback / Pelanggan sedang dikunci oleh Environment Variables server (TRIPAY_CALLBACK_URL / TRIPAY_RETURN_URL).',
        });
        return;
      }

      const parsed = AdminTripayUrlsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'INVALID_INPUT',
          message: 'Format URL Callback atau URL Pelanggan tidak valid.',
        });
        return;
      }

      const cbCheck = validateOptionalTripayUrl(parsed.data.callbackUrl);
      if (!cbCheck.ok) {
        res.status(400).json({ error: 'INVALID_CALLBACK_URL', message: `URL Callback: ${cbCheck.message}` });
        return;
      }
      const retCheck = validateOptionalTripayUrl(parsed.data.returnUrl);
      if (!retCheck.ok) {
        res.status(400).json({ error: 'INVALID_RETURN_URL', message: `URL Pelanggan: ${retCheck.message}` });
        return;
      }

      runtimeTripayUrls = {
        callbackUrl: cbCheck.value,
        returnUrl: retCheck.value,
      };

      res.json({
        success: true,
        ...getResolvedTripayUrls(req),
        message: 'URL Callback dan URL Pelanggan berhasil diperbarui di server.',
      });
    },
  );

  // Admin-only runtime Tripay credential save (stored strictly in server memory)
  app.post(
    '/api/admin/tripay-config',
    verifyFirebaseAuth,
    requireVerifiedAdmin,
    (req: AuthedRequest, res: Response) => {
      const current = getTripayConfig();
      if (current.source === 'env') {
        res.status(409).json({
          error: 'ENV_LOCKED',
          message:
            'Kredensial Tripay sudah dikunci oleh Environment Variables server (Vercel/Secrets). Ubah langsung di panel Environment Variables untuk menggantinya.',
        });
        return;
      }

      const parsed = AdminTripayConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'INVALID_INPUT',
          message: 'Format data kredensial Tripay tidak valid.',
        });
        return;
      }

      const nextApiKey = parsed.data.apiKey.trim() || runtimeTripayConfig?.apiKey || '';
      const nextPrivateKey = parsed.data.privateKey.trim() || runtimeTripayConfig?.privateKey || '';
      const nextMerchantCode = parsed.data.merchantCode.trim();
      const nextMode = parsed.data.mode;

      if (!nextApiKey || !nextPrivateKey || !nextMerchantCode) {
        res.status(400).json({
          error: 'MISSING_FIELDS',
          message: 'TRIPAY_API_KEY, TRIPAY_PRIVATE_KEY, dan TRIPAY_MERCHANT_CODE wajib terisi.',
        });
        return;
      }

      runtimeTripayConfig = {
        apiKey: nextApiKey,
        privateKey: nextPrivateKey,
        merchantCode: nextMerchantCode,
        mode: nextMode,
      };

      res.json({
        success: true,
        configured: true,
        source: 'cms',
        mode: nextMode,
        merchantCode: nextMerchantCode,
        hasApiKey: true,
        hasPrivateKey: true,
        envLocked: false,
        message: 'Kredensial Tripay aktif di memori server untuk sesi ini.',
      });
    },
  );

  // Admin-only clear runtime Tripay credentials
  app.delete(
    '/api/admin/tripay-config',
    verifyFirebaseAuth,
    requireVerifiedAdmin,
    (_req: AuthedRequest, res: Response) => {
      runtimeTripayConfig = null;
      res.json({
        success: true,
        message: 'Kredensial Tripay sesi server berhasil dihapus.',
      });
    },
  );

  // Admin-only live connection check against Tripay payment-channel endpoint
  app.post(
    '/api/admin/tripay-test',
    verifyFirebaseAuth,
    requireVerifiedAdmin,
    async (_req: AuthedRequest, res: Response) => {
      const cfg = getTripayConfig();
      if (!cfg.configured) {
        res.status(400).json({
          ok: false,
          message: 'Kredensial Tripay belum lengkap.',
        });
        return;
      }
      try {
        const response = await fetch(`${cfg.baseUrl}/merchant/payment-channel`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${cfg.apiKey}` },
        });
        const data = (await response.json()) as {
          success?: boolean;
          data?: unknown[];
          message?: string;
        };
        if (!response.ok || !data.success) {
          res.status(502).json({
            ok: false,
            mode: cfg.mode,
            message: data.message || 'Tripay menolak kredensial yang diberikan.',
          });
          return;
        }
        const count = Array.isArray(data.data) ? data.data.length : 0;
        res.json({
          ok: true,
          mode: cfg.mode,
          channelCount: count,
          message: `Koneksi Tripay ${cfg.mode} berhasil (${count} kanal aktif).`,
        });
      } catch {
        res.status(502).json({
          ok: false,
          mode: cfg.mode,
          message: 'Tidak dapat terhubung ke API Tripay.',
        });
      }
    },
  );

  app.get('/api/payment/channels', async (_req: Request, res: Response) => {
    const cfg = getTripayConfig();
    if (!cfg.configured) {
      res.json({
        configured: false,
        mode: cfg.mode,
        channels: [],
        message:
          'Tripay belum dikonfigurasi pada environment server. Tambahkan TRIPAY_API_KEY, TRIPAY_PRIVATE_KEY, dan TRIPAY_MERCHANT_CODE.',
      });
      return;
    }
    try {
      const response = await fetch(`${cfg.baseUrl}/merchant/payment-channel`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${cfg.apiKey}` },
      });
      const data = (await response.json()) as {
        success?: boolean;
        data?: unknown[];
        message?: string;
      };
      if (!response.ok || !data.success) {
        res.status(502).json({
          configured: true,
          mode: cfg.mode,
          channels: [],
          message: data.message || 'Gagal mengambil daftar kanal pembayaran dari Tripay.',
        });
        return;
      }
      res.json({ configured: true, mode: cfg.mode, channels: data.data || [] });
    } catch {
      res.status(502).json({
        configured: true,
        mode: cfg.mode,
        channels: [],
        message: 'Koneksi ke Tripay API sedang mengalami kendala.',
      });
    }
  });

  app.post('/api/payment/create', verifyFirebaseAuth, async (req: AuthedRequest, res: Response) => {
    const parsed = CreatePaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Data pembayaran tidak valid.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const cfg = getTripayConfig();
    if (!cfg.configured) {
      res.status(503).json({
        error: 'TRIPAY_NOT_CONFIGURED',
        configured: false,
        mode: cfg.mode,
        message:
          'Gateway pembayaran Tripay belum memiliki kredensial server (TRIPAY_API_KEY, TRIPAY_PRIVATE_KEY, TRIPAY_MERCHANT_CODE). Pesanan tersimpan sebagai UNPAID dan dapat diverifikasi oleh Admin atau setelah kredensial dipasang.',
      });
      return;
    }

    const input = parsed.data;
    const signature = createTripaySignature(
      cfg.merchantCode,
      input.orderNumber,
      input.amount,
      cfg.privateKey,
    );
    const urls = getResolvedTripayUrls(req);
    const customReturnBase = urls.returnUrl;
    const returnUrl = customReturnBase
      ? customReturnBase.endsWith('/payment')
        ? `${customReturnBase}/${encodeURIComponent(input.orderId)}`
        : customReturnBase
      : `${urls.baseUrl}/payment/${encodeURIComponent(input.orderId)}`;
    const callbackUrl = urls.effectiveCallbackUrl;

    const payload = {
      method: input.method,
      merchant_ref: input.orderNumber,
      amount: input.amount,
      customer_name: input.customerName,
      customer_email: input.customerEmail,
      customer_phone: input.customerPhone || '081234567890',
      order_items: input.orderItems,
      return_url: returnUrl,
      callback_url: callbackUrl,
      expired_time: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
      signature,
    };

    try {
      const response = await fetch(`${cfg.baseUrl}/transaction/create`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: {
          reference?: string;
          checkout_url?: string;
          pay_code?: string;
          amount?: number;
          status?: string;
          expired_time?: number;
        };
      };
      if (!response.ok || !data.success || !data.data) {
        res.status(502).json({
          error: 'TRIPAY_API_ERROR',
          message: data.message || 'Tripay menolak pembuatan transaksi.',
        });
        return;
      }

      res.json({
        success: true,
        mode: cfg.mode,
        reference: data.data.reference || '',
        checkoutUrl: data.data.checkout_url || '',
        payCode: data.data.pay_code || '',
        amount: data.data.amount || input.amount,
        status: data.data.status || 'UNPAID',
        expiredTime: data.data.expired_time || null,
      });
    } catch {
      res.status(502).json({
        error: 'TRIPAY_NETWORK_ERROR',
        message: 'Tidak dapat menghubungi server Tripay saat membuat transaksi.',
      });
    }
  });

  app.get('/api/payment/callback', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      message: 'Endpoint callback Tripay aktif. Kirim notifikasi menggunakan metode POST dengan signature HMAC-SHA256.',
    });
  });

  app.post('/api/payment/callback', (req: AuthedRequest, res: Response) => {
    const cfg = getTripayConfig();
    if (!cfg.configured) {
      res.status(503).json({ success: false, message: 'Tripay credentials not configured.' });
      return;
    }

    const signature = String(req.headers['x-callback-signature'] || '');
    const event = String(req.headers['x-callback-event'] || '');
    const rawBody = req.rawBody || '';

    if (event !== 'payment_status') {
      res.status(400).json({ success: false, message: 'Unsupported callback event.' });
      return;
    }

    if (!verifyTripayCallbackSignature(rawBody, signature, cfg.privateKey)) {
      res.status(403).json({ success: false, message: 'Invalid callback signature.' });
      return;
    }

    const body = req.body as {
      reference?: string;
      merchant_ref?: string;
      status?: string;
    };
    const reference = String(body.reference || '').trim();
    const merchantRef = String(body.merchant_ref || '').trim();
    const status = String(body.status || '').toUpperCase().trim();

    if (
      !reference ||
      !merchantRef ||
      !['PAID', 'EXPIRED', 'FAILED', 'REFUND', 'REFUNDED'].includes(status)
    ) {
      res.status(400).json({ success: false, message: 'Malformed callback payload.' });
      return;
    }

    const idempotencyKey = `${reference}:${status}`;
    if (processedCallbacks.has(idempotencyKey)) {
      res.json({ success: true, duplicate: true });
      return;
    }

    if (processedCallbacks.size >= 5000) {
      const oldestKey = processedCallbacks.keys().next().value;
      if (oldestKey) processedCallbacks.delete(oldestKey);
    }

    processedCallbacks.set(idempotencyKey, {
      status: status === 'REFUND' ? 'REFUNDED' : status,
      reference,
      merchantRef,
      updatedAt: new Date().toISOString(),
    });

    res.json({ success: true, verified: true, reference, merchantRef, status });
  });

  app.get('/api/payment/status', verifyFirebaseAuth, async (req: AuthedRequest, res: Response) => {
    const reference = String(req.query.reference || '').trim();
    if (!reference || !/^[a-zA-Z0-9_-]{3,120}$/.test(reference)) {
      res.status(400).json({ error: 'INVALID_REFERENCE', message: 'Referensi transaksi tidak valid.' });
      return;
    }

    const cfg = getTripayConfig();
    if (!cfg.configured) {
      res.status(503).json({
        error: 'TRIPAY_NOT_CONFIGURED',
        configured: false,
        message: 'Kredensial Tripay belum dikonfigurasi di server.',
      });
      return;
    }

    try {
      const response = await fetch(
        `${cfg.baseUrl}/transaction/detail?reference=${encodeURIComponent(reference)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${cfg.apiKey}` },
        },
      );
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: {
          reference?: string;
          merchant_ref?: string;
          status?: string;
          amount?: number;
          payment_method?: string;
        };
      };
      if (!response.ok || !data.success || !data.data) {
        res.status(502).json({
          error: 'TRIPAY_STATUS_ERROR',
          message: data.message || 'Gagal memeriksa status transaksi.',
        });
        return;
      }
      res.json({
        success: true,
        reference: data.data.reference,
        merchantRef: data.data.merchant_ref,
        status: data.data.status,
        amount: data.data.amount,
        paymentMethod: data.data.payment_method,
      });
    } catch {
      res.status(502).json({
        error: 'TRIPAY_NETWORK_ERROR',
        message: 'Gagal terhubung ke Tripay API.',
      });
    }
  });

  app.post('/api/payment/refund', verifyFirebaseAuth, (req: AuthedRequest, res: Response) => {
    if (!req.user || !req.user.emailVerified || !getAdminEmails().has(req.user.email)) {
      res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Hanya Admin terverifikasi yang dapat memproses refund.',
      });
      return;
    }
    const parsed = RefundSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT', message: 'Data refund tidak valid.' });
      return;
    }
    const cfg = getTripayConfig();
    if (!cfg.configured) {
      res.status(503).json({
        error: 'TRIPAY_NOT_CONFIGURED',
        message:
          'Kredensial Tripay belum dikonfigurasi. Lakukan pencatatan refund secara manual di panel Admin setelah pengembalian dana selesai.',
      });
      return;
    }
    res.json({
      success: true,
      status: 'REFUND_REQUESTED',
      orderId: parsed.data.orderId,
      reference: parsed.data.reference,
      message:
        'Permintaan refund tercatat. Selesaikan pengembalian dana melalui dashboard merchant Tripay.',
    });
  });

  let adsTxtCache: { content: string; expiresAt: number } | null = null;
  const ADSENSE_PUB_REGEX = /^ca-pub-[0-9]{8,24}$/;

  const buildAdsTxt = (pubIdRaw: string, customRaw: string): string => {
    const sanitizedCustom = customRaw
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 100)
      .join('\n')
      .slice(0, 4000);
    if (sanitizedCustom) return `${sanitizedCustom}\n`;

    const pubId = pubIdRaw.trim();
    if (ADSENSE_PUB_REGEX.test(pubId)) {
      const sellerId = pubId.replace(/^ca-/, '');
      return `google.com, ${sellerId}, DIRECT, f08c47fec0942fa0\n`;
    }
    return '# SAPALEWA.ID ads.txt — isi Publisher ID Google AdSense di menu Admin > AdSense.\n';
  };

  app.get('/ads.txt', async (_req: Request, res: Response) => {
    try {
      const now = Date.now();
      if (adsTxtCache && adsTxtCache.expiresAt > now) {
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.type('text/plain; charset=utf-8').send(adsTxtCache.content);
        return;
      }

      let pubId = (process.env.ADSENSE_PUBLISHER_ID || '').trim();
      let customAdsTxt = '';

      if (firebaseProjectId && firebaseDatabaseId) {
        const restUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId)}/databases/${encodeURIComponent(firebaseDatabaseId)}/documents/siteSettings/general`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        try {
          const resp = await fetch(restUrl, { signal: controller.signal });
          if (resp.ok) {
            const docJson = (await resp.json()) as {
              fields?: {
                adsensePublisherId?: { stringValue?: string };
                adsenseAdsTxt?: { stringValue?: string };
              };
            };
            const fetchedPub = docJson.fields?.adsensePublisherId?.stringValue;
            const fetchedCustom = docJson.fields?.adsenseAdsTxt?.stringValue;
            if (typeof fetchedPub === 'string' && fetchedPub.trim()) {
              pubId = fetchedPub.trim();
            }
            if (typeof fetchedCustom === 'string' && fetchedCustom.trim()) {
              customAdsTxt = fetchedCustom;
            }
          }
        } finally {
          clearTimeout(timer);
        }
      }

      const content = buildAdsTxt(pubId, customAdsTxt);
      adsTxtCache = { content, expiresAt: now + 60_000 };
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.type('text/plain; charset=utf-8').send(content);
    } catch {
      const fallback = buildAdsTxt(process.env.ADSENSE_PUBLISHER_ID || '', '');
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.type('text/plain; charset=utf-8').send(fallback);
    }
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /admin',
        'Disallow: /api/',
        'Sitemap: https://sapalewa.id/sitemap.xml',
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const routes = ['/', '/produk', '/layanan', '/tool-box', '/portfolio', '/blog', '/tentang-kami', '/kontak'];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>https://sapalewa.id${route}</loc>
    <changefreq>${route === '/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  return app;
}
