package com.suriya.regexengine.RegexEngine;

import com.suriya.regexengine.Dtos.EdgeDto;
import com.suriya.regexengine.Dtos.GraphResponse;
import com.suriya.regexengine.Dtos.NodeDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class GraphSerializer {

    public GraphResponse serialize(NFAFragment nfa){
        GraphResponse response = new GraphResponse();
        response.nodes = new ArrayList<>();
        response.edges = new ArrayList<>();

        Set<State> visited = new HashSet<>();
        Queue<State> queue = new LinkedList<>();

        queue.add(nfa.start);
        visited.add(nfa.start);

        while(!queue.isEmpty()){
            State current = queue.poll();

            NodeDto nodeDto = new NodeDto();
            nodeDto.id = current.id;
            nodeDto.label = String.valueOf(current.id);
            nodeDto.isStart = (nfa.start == current);
            nodeDto.isFinal = current.isFinal;
            response.nodes.add(nodeDto);

            for(Transition t: current.transitions){
                EdgeDto edgeDto = new EdgeDto();
                edgeDto.id = current.id + "-" + t.target.id + "-" + UUID.randomUUID().toString();
                edgeDto.source = current.id;
                edgeDto.target = t.target.id;
                edgeDto.label = (t.label == null)? "ε": t.label;
                response.edges.add(edgeDto);

                if(!visited.contains(t.target)){
                    visited.add(t.target);
                    queue.add(t.target);
                }
            }
        }

        return response;
    }
}
