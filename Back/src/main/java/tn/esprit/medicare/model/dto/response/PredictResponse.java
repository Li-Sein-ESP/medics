package tn.esprit.medicare.model.dto.response;

import lombok.*;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PredictResponse {

    /** The predicted progression label: improving | stable | worsening */
    private String progression;

    /**
     * Per-class confidence percentages.
     * Keys: "improving", "stable", "worsening". Values are 0–100.
     */
    private Map<String, Double> confidence;
}
