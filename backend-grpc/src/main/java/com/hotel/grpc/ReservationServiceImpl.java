package com.hotel.grpc;

import io.grpc.stub.StreamObserver;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

public class ReservationServiceImpl extends ReservationServiceGrpc.ReservationServiceImplBase {
    private final ConcurrentHashMap<Long, ReservationResponse> reservations = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    @Override
    public void createReservation(CreateReservationRequest request,
            StreamObserver<ReservationResponse> responseObserver) {
        long id = idCounter.getAndIncrement();
        ReservationResponse response = ReservationResponse.newBuilder()
                .setId(id)
                .setClientId(request.getClientId())
                .setChambreId(request.getChambreId())
                .setDateDebut(request.getDateDebut())
                .setDateFin(request.getDateFin())
                .setPreferences(request.getPreferences())
                .build();

        reservations.put(id, response);
        responseObserver.onNext(response);
        responseObserver.onCompleted();
    }

    @Override
    public void getReservation(GetReservationRequest request, StreamObserver<ReservationResponse> responseObserver) {
        ReservationResponse response = reservations.get(request.getId());
        if (response != null) {
            responseObserver.onNext(response);
        }
        responseObserver.onCompleted();
    }
}
