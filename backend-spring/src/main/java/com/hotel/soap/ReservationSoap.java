package com.hotel.soap;

import jakarta.xml.bind.annotation.*;
import lombok.Data;

@Data
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "reservationSoap", propOrder = {
        "id",
        "clientId",
        "chambreId",
        "dateDebut",
        "dateFin",
        "preferences"
})
public class ReservationSoap {
    private Long id;
    private Long clientId;
    private Long chambreId;
    private String dateDebut;
    private String dateFin;
    private String preferences;
}
