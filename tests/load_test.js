import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '30s', target: 20 }, // ramp up to 20 users
        { duration: '1m', target: 100 }, // stay at 100 users
        { duration: '30s', target: 0 },  // scale down
    ],
};

const REST_URL = 'http://localhost:8081/api/reservations';
const GRAPHQL_URL = 'http://localhost:4000';

export default function () {
    // 1. Test REST
    let restRes = http.get(REST_URL);
    check(restRes, { 'REST status is 200': (r) => r.status === 200 });

    // 2. Test GraphQL
    let gqlQuery = JSON.stringify({
        query: '{ reservations { id dateDebut } }',
    });
    let gqlRes = http.post(GRAPHQL_URL, gqlQuery, {
        headers: { 'Content-Type': 'application/json' },
    });
    check(gqlRes, { 'GraphQL status is 200': (r) => r.status === 200 });

    // 3. Test SOAP (If endpoint is up)
    const soapEnvelope = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:soap="http://hotel.com/soap">
      <soapenv:Body>
        <soap:createReservationRequest>
          <soap:clientId>1</soap:clientId>
          <soap:chambreId>1</soap:chambreId>
          <soap:dateDebut>2023-01-01</soap:dateDebut>
          <soap:dateFin>2023-01-10</soap:dateFin>
        </soap:createReservationRequest>
      </soapenv:Body>
    </soapenv:Envelope>
  `;
    let soapRes = http.post('http://localhost:8081/ws', soapEnvelope, {
        headers: { 'Content-Type': 'text/xml' },
    });
    // check(soapRes, { 'SOAP status is 200': (r) => r.status === 200 });

    sleep(1);
}
