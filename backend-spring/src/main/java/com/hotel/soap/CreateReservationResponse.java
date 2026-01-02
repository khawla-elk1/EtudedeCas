package com.hotel.soap;

import jakarta.xml.bind.annotation.*;
import lombok.Data;

@Data
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "", propOrder = {
        "reservation"
})
@XmlRootElement(name = "createReservationResponse")
public class CreateReservationResponse {
    @XmlElement(required = true)
    private ReservationSoap reservation;
}
