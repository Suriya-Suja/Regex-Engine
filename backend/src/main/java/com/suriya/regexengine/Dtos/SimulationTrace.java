package com.suriya.regexengine.Dtos;

import lombok.Data;

import java.util.List;
import java.util.Set;

@Data
public class SimulationTrace {
    public boolean isMatch;
    public List<Step> steps;

    public static class Step{
        public String inputChar;
        public Set<Integer> activeStates;
    }
}
