package com.hotel.soap;

import jakarta.xml.bind.annotation.*;
import lombok.Data;

@Data
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "", propOrder = {
        "clientId",
        "chambreId",
        "dateDebut",
        "dateFin",
        "preferences"
})
@XmlRootElement(name = "createReservationRequest")
public class CreateReservationRequest {
    @XmlElement(required = true)
    private Long clientId;
    @XmlElement(required = true)
    private Long chambreId;
    @XmlElement(required = true)
    private String dateDebut;
    @XmlElement(required = true)
    private String dateFin;
    private String preferences;
}
