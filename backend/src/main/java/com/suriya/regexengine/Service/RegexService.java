package com.suriya.regexengine.Service;

import com.suriya.regexengine.Dtos.GraphResponse;
import com.suriya.regexengine.Dtos.VisualizeRequest;
import com.suriya.regexengine.RegexEngine.*;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class RegexService {

    private final NFACompiler nfaCompiler;
    private final RegexConvertor regexConvertor;
    private final GraphSerializer graphSerializer;
    private final NFASimulator nfasimulator;

    public GraphResponse getGraphResponse(VisualizeRequest request){
        State.resetCounter();
        String postfix = regexConvertor.toPostfix(request.regex);
        NFAFragment nfa = nfaCompiler.compile(postfix);
        nfa.end.isFinal = true;
        GraphResponse response = graphSerializer.serialize(nfa);
        response.trace = nfasimulator.simulateWithTrace(nfa, request.testString);

        return response;
    }

}
