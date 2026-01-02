package com.hotel.soap;

import com.hotel.model.Reservation;
import com.hotel.repository.ReservationRepository;
import com.hotel.repository.ClientRepository;
import com.hotel.repository.ChambreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.ws.server.endpoint.annotation.Endpoint;
import org.springframework.ws.server.endpoint.annotation.PayloadRoot;
import org.springframework.ws.server.endpoint.annotation.RequestPayload;
import org.springframework.ws.server.endpoint.annotation.ResponsePayload;

import java.time.LocalDate;

@Endpoint
public class ReservationSoapEndpoint {
    private static final String NAMESPACE_URI = "http://hotel.com/soap";

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private ChambreRepository chambreRepository;

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "createReservationRequest")
    @ResponsePayload
    public CreateReservationResponse createReservation(@RequestPayload CreateReservationRequest request) {
        Reservation reservation = new Reservation();
        reservation.setClient(clientRepository.findById(request.getClientId()).orElse(null));
        reservation.setChambre(chambreRepository.findById(request.getChambreId()).orElse(null));
        reservation.setDateDebut(LocalDate.parse(request.getDateDebut()));
        reservation.setDateFin(LocalDate.parse(request.getDateFin()));
        reservation.setPreferences(request.getPreferences());

        Reservation saved = reservationRepository.save(reservation);

        CreateReservationResponse response = new CreateReservationResponse();
        ReservationSoap soapRes = new ReservationSoap();
        soapRes.setId(saved.getId());
        soapRes.setClientId(saved.getClient().getId());
        soapRes.setChambreId(saved.getChambre().getId());
        soapRes.setDateDebut(saved.getDateDebut().toString());
        soapRes.setDateFin(saved.getDateFin().toString());
        soapRes.setPreferences(saved.getPreferences());
        response.setReservation(soapRes);
        return response;
    }
}
