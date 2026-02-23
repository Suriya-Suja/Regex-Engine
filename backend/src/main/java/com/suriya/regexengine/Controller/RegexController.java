package com.suriya.regexengine.Controller;

import com.suriya.regexengine.Dtos.GraphResponse;
import com.suriya.regexengine.Dtos.VisualizeRequest;
import com.suriya.regexengine.RegexEngine.*;
import com.suriya.regexengine.Service.RegexService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/api/regex")
@CrossOrigin(origins = "http://localhost:5173")
public class RegexController {

    private final RegexService regexService;

    @PostMapping("/visualize")
    public ResponseEntity<GraphResponse> visualize(@RequestBody VisualizeRequest request){

        return ResponseEntity.ok(regexService.getGraphResponse(request));

    }
}

