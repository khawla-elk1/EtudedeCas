package com.hotel.grpc;

import io.grpc.Server;
import io.grpc.ServerBuilder;
import io.grpc.stub.StreamObserver;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

public class ReservationGrpcServer {
    public static void main(String[] args) throws IOException, InterruptedException {
        Server server = ServerBuilder.forPort(9091)
                .addService(new ReservationServiceImpl())
                .build();

        System.out.println("gRPC Server started on port 9091");
        server.start();
        server.awaitTermination();
    }

    static class ReservationServiceImpl extends ReservationServiceGrpc.ReservationServiceImplBase {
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
        public void getReservation(GetReservationRequest request,
                StreamObserver<ReservationResponse> responseObserver) {
            ReservationResponse response = reservations.get(request.getId());
            if (response != null) {
                responseObserver.onNext(response);
            }
            responseObserver.onCompleted();
        }
    }
}
