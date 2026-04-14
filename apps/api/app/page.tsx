const exampleRequest = `curl -X POST https://your-api-domain.vercel.app/api/vat/lookup \\
  -H "Content-Type: application/json" \\
  -d '{"vatNumber":"IE6388047V"}'`;

const exampleResponse = `{
  "ok": true,
  "data": {
    "countryCode": "IE",
    "countryName": "Ireland",
    "vatNumber": "6388047V",
    "formattedVatNumber": "IE6388047V",
    "requestDate": "2026-04-14+02:00",
    "valid": true,
    "companyName": "GOOGLE IRELAND LIMITED",
    "address": "3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4",
    "addressLines": ["3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4"]
  }
}`;

const endpoints = [
  {
    method: 'GET',
    path: '/api/health',
    description: 'Basic uptime and service metadata'
  },
  {
    method: 'POST',
    path: '/api/vat/lookup',
    description: 'Validate an EU VAT number against the VIES SOAP service'
  }
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 py-12 text-zinc-950 dark:text-zinc-50 sm:px-10">
      <section className="grid gap-6 rounded-3xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <span className="w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
          Backend Ready
        </span>
        <div className="grid gap-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">VAT Check EU API</h1>
          <p className="max-w-3xl text-base leading-7 text-zinc-600 dark:text-zinc-300 sm:text-lg">
            This Next.js service exposes a small REST API for validating EU VAT numbers. It sits in
            front of the official VIES SOAP endpoint and returns normalized JSON for the Expo app.
          </p>
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl border border-black/10 bg-zinc-50 p-8 dark:border-white/10 dark:bg-zinc-900">
        <h2 className="text-2xl font-semibold tracking-tight">Endpoints</h2>
        <div className="grid gap-3">
          {endpoints.map((endpoint) => (
            <div
              key={endpoint.path}
              className="flex flex-col gap-2 rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-zinc-950 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-white dark:bg-zinc-100 dark:text-zinc-950">
                  {endpoint.method}
                </span>
                <code className="text-sm sm:text-base">{endpoint.path}</code>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">{endpoint.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="grid gap-4 rounded-3xl border border-black/10 bg-white p-8 dark:border-white/10 dark:bg-zinc-950">
          <h2 className="text-2xl font-semibold tracking-tight">Request Example</h2>
          <pre className="overflow-x-auto rounded-2xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-100">
            <code>{exampleRequest}</code>
          </pre>
        </div>
        <div className="grid gap-4 rounded-3xl border border-black/10 bg-white p-8 dark:border-white/10 dark:bg-zinc-950">
          <h2 className="text-2xl font-semibold tracking-tight">Response Shape</h2>
          <pre className="overflow-x-auto rounded-2xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-100">
            <code>{exampleResponse}</code>
          </pre>
        </div>
      </section>

      <section className="grid gap-3 rounded-3xl border border-amber-500/20 bg-amber-500/10 p-8 text-sm leading-7 text-amber-950 dark:text-amber-100">
        <h2 className="text-2xl font-semibold tracking-tight">Operational Notes</h2>
        <p>
          The response reflects data provided by EU member states through VIES. Availability and
          data quality are controlled by the upstream service.
        </p>
        <p>
          The mobile app can point at this API with <code>EXPO_PUBLIC_API_URL</code>, or infer a
          local LAN URL during Expo development.
        </p>
      </section>
    </main>
  );
}
