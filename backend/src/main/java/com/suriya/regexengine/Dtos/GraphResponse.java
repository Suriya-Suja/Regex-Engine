package com.suriya.regexengine.Dtos;

import lombok.Data;

import java.util.List;

@Data
public class GraphResponse {
    public List<NodeDto> nodes;
    public List<EdgeDto> edges;
    public SimulationTrace trace;

}
