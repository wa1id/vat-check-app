import { describe, expect, it, vi } from 'vitest';

import { lookupVat } from './vies';

const validSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><ns2:checkVatResponse xmlns:ns2="urn:ec.europa.eu:taxud:vies:services:checkVat:types"><ns2:countryCode>IE</ns2:countryCode><ns2:vatNumber>6388047V</ns2:vatNumber><ns2:requestDate>2026-04-14+02:00</ns2:requestDate><ns2:valid>true</ns2:valid><ns2:name>GOOGLE IRELAND LIMITED</ns2:name><ns2:address>3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4</ns2:address></ns2:checkVatResponse></env:Body></env:Envelope>`;

const invalidVatSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><ns2:checkVatResponse xmlns:ns2="urn:ec.europa.eu:taxud:vies:services:checkVat:types"><ns2:countryCode>IE</ns2:countryCode><ns2:vatNumber>1234567A</ns2:vatNumber><ns2:requestDate>2026-04-14+02:00</ns2:requestDate><ns2:valid>false</ns2:valid><ns2:name>---</ns2:name><ns2:address>---</ns2:address></ns2:checkVatResponse></env:Body></env:Envelope>`;

const faultSoapResponse = `<env:Envelope xmlns:env="http://schemas.xmlsoap.org/soap/envelope/"><env:Header/><env:Body><env:Fault><faultcode>env:Server</faultcode><faultstring>INVALID_INPUT</faultstring></env:Fault></env:Body></env:Envelope>`;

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
