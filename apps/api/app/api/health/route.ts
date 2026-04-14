export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json({
    ok: true,
    service: 'vat-check-api',
    timestamp: new Date().toISOString(),
    upstream: 'https://ec.europa.eu/taxation_customs/vies/services/checkVatService'
  });
}
