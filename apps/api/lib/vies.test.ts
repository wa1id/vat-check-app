import { describe, expect, it, vi } from 'vitest';

import { lookupVat } from './vies';

const validSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><ns2:checkVatResponse xmlns:ns2="urn:ec.europa.eu:taxud:vies:services:checkVat:types"><ns2:countryCode>IE</ns2:countryCode><ns2:vatNumber>6388047V</ns2:vatNumber><ns2:requestDate>2026-04-14+02:00</ns2:requestDate><ns2:valid>true</ns2:valid><ns2:name>GOOGLE IRELAND LIMITED</ns2:name><ns2:address>3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4</ns2:address></ns2:checkVatResponse></env:Body></env:Envelope>`;

const invalidVatSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><ns2:checkVatResponse xmlns:ns2="urn:ec.europa.eu:taxud:vies:services:checkVat:types"><ns2:countryCode>IE</ns2:countryCode><ns2:vatNumber>1234567A</ns2:vatNumber><ns2:requestDate>2026-04-14+02:00</ns2:requestDate><ns2:valid>false</ns2:valid><ns2:name>---</ns2:name><ns2:address>---</ns2:address></ns2:checkVatResponse></env:Body></env:Envelope>`;

const faultSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><env:Fault><faultcode>env:Server</faultcode><faultstring>INVALID_INPUT</faultstring></env:Fault></env:Body></env:Envelope>`;

// Shapes below were captured from the official VIES checkVatTestService.
const approxSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><ns2:checkVatApproxResponse xmlns:ns2="urn:ec.europa.eu:taxud:vies:services:checkVat:types"><ns2:countryCode>IE</ns2:countryCode><ns2:vatNumber>6388047V</ns2:vatNumber><ns2:requestDate>2026-12-22+01:00</ns2:requestDate><ns2:valid>true</ns2:valid><ns2:traderName>GOOGLE IRELAND LIMITED</ns2:traderName><ns2:traderCompanyType>---</ns2:traderCompanyType><ns2:traderAddress>BARROW STREET, DUBLIN 4</ns2:traderAddress><ns2:requestIdentifier>WAPI0000001</ns2:requestIdentifier></ns2:checkVatApproxResponse></env:Body></env:Envelope>`;

const soapFault = (fault: string) =>
  `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><env:Fault><faultcode>env:Server</faultcode><faultstring>${fault}</faultstring></env:Fault></env:Body></env:Envelope>`;

const requestBodies = (fetchMock: { mock: { calls: Parameters<typeof fetch>[] } }) =>
  fetchMock.mock.calls.map((call) => String(call[1]?.body));

describe('lookupVat with a requester', () => {
  const request = { requesterVatNumber: 'be 0123.456.749', vatNumber: 'IE6388047V' };

  it('returns the consultation number VIES issues', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(approxSoapResponse));

    await expect(lookupVat(request, fetchMock)).resolves.toMatchObject({
      address: 'BARROW STREET, DUBLIN 4',
      companyName: 'GOOGLE IRELAND LIMITED',
      consultationNumber: 'WAPI0000001',
      consultationStatus: 'issued',
      requesterVatNumber: 'BE0123456749',
      valid: true
    });

    const [body] = requestBodies(fetchMock);
    expect(body).toContain('<tns:checkVatApprox>');
    expect(body).toContain('<tns:requesterCountryCode>BE</tns:requesterCountryCode>');
    expect(body).toContain('<tns:requesterVatNumber>0123456749</tns:requesterVatNumber>');
  });

  it('assembles the address when it arrives in separate fields', async () => {
    const xml = approxSoapResponse.replace(
      '<ns2:traderAddress>BARROW STREET, DUBLIN 4</ns2:traderAddress>',
      '<ns2:traderStreet>Hoofdstraat 1</ns2:traderStreet><ns2:traderPostcode>1000</ns2:traderPostcode><ns2:traderCity>Brussel</ns2:traderCity>'
    );

    await expect(lookupVat(request, vi.fn(async () => new Response(xml)))).resolves.toMatchObject({
      addressLines: ['Hoofdstraat 1', '1000 Brussel']
    });
  });

  it.each([
    ['INVALID_REQUESTER_INFO', 'requester_invalid'],
    ['MS_UNAVAILABLE', 'unavailable'],
    ['MS_MAX_CONCURRENT_REQ', 'unavailable']
  ])('still answers without proof after %s', async (fault, consultationStatus) => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(soapFault(fault)))
      .mockResolvedValueOnce(new Response(validSoapResponse));

    await expect(lookupVat(request, fetchMock)).resolves.toMatchObject({
      companyName: 'GOOGLE IRELAND LIMITED',
      consultationNumber: null,
      consultationStatus,
      valid: true
    });
    expect(requestBodies(fetchMock)[1]).toContain('<tns:checkVat>');
  });

  it('skips the requester when its number is malformed', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(validSoapResponse));

    await expect(
      lookupVat({ requesterVatNumber: '<x/>', vatNumber: 'IE6388047V' }, fetchMock)
    ).resolves.toMatchObject({ consultationStatus: 'requester_invalid', requesterVatNumber: null });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestBodies(fetchMock)[0]).not.toContain('requester');
  });

  it('does not retry faults that concern the checked number', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(soapFault('INVALID_INPUT')));

    await expect(lookupVat(request, fetchMock)).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('lookupVat', () => {
  it('normalizes a valid VIES response', async () => {
    const fetchMock = vi.fn(async () => new Response(validSoapResponse, { status: 200 }));

    await expect(lookupVat({ vatNumber: 'IE6388047V' }, fetchMock)).resolves.toEqual({
      address: '3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4',
      addressLines: ['3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4'],
      companyName: 'GOOGLE IRELAND LIMITED',
      countryCode: 'IE',
      countryName: 'Ireland',
      formattedVatNumber: 'IE6388047V',
      requestDate: '2026-04-14+02:00',
      valid: true,
      vatNumber: '6388047V'
    });
  });

  it('strips dots, spaces, and hyphens before querying VIES', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(validSoapResponse, { status: 200 }));

    await lookupVat({ vatNumber: 'be 0123.456-749' }, fetchMock);

    const requestBody = String(fetchMock.mock.calls[0]?.[1]?.body);
    expect(requestBody).toContain('<tns:countryCode>BE</tns:countryCode>');
    expect(requestBody).toContain('<tns:vatNumber>0123456749</tns:vatNumber>');
  });

  it('maps the GR prefix to the VIES country code EL', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(validSoapResponse, { status: 200 }));

    await lookupVat({ vatNumber: 'GR123456789' }, fetchMock);

    const requestBody = String(fetchMock.mock.calls[0]?.[1]?.body);
    expect(requestBody).toContain('<tns:countryCode>EL</tns:countryCode>');
    expect(requestBody).toContain('<tns:vatNumber>123456789</tns:vatNumber>');
  });

  it('maps placeholder name and address values to null', async () => {
    const fetchMock = vi.fn(async () => new Response(invalidVatSoapResponse, { status: 200 }));

    await expect(lookupVat({ countryCode: 'IE', vatNumber: '1234567A' }, fetchMock)).resolves.toMatchObject({
      address: null,
      addressLines: [],
      companyName: null,
      valid: false
    });
  });

  it('surfaces SOAP fault codes as typed lookup errors', async () => {
    const fetchMock = vi.fn(async () => new Response(faultSoapResponse, { status: 500 }));

    await expect(lookupVat({ vatNumber: 'ZZ1' }, fetchMock)).rejects.toEqual(
      expect.objectContaining({
        code: 'BAD_REQUEST',
        status: 400
      })
    );

    await expect(lookupVat({ countryCode: 'IE', vatNumber: '1' }, fetchMock)).rejects.toEqual(
      expect.objectContaining({
        code: 'BAD_REQUEST',
        status: 400
      })
    );
  });

  it('maps upstream INVALID_INPUT faults when a request passes local validation', async () => {
    const fetchMock = vi.fn(async () => new Response(faultSoapResponse, { status: 500 }));

    await expect(lookupVat({ countryCode: 'IE', vatNumber: '12' }, fetchMock)).rejects.toEqual(
      expect.objectContaining({
        code: 'INVALID_INPUT',
        status: 400
      })
    );
  });
});
