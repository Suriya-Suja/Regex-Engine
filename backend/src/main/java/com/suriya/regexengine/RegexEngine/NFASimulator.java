package com.suriya.regexengine.RegexEngine;

import com.suriya.regexengine.Dtos.SimulationTrace;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.Stack;
import java.util.stream.Collectors;

@Component
public class NFASimulator {

    // Returns all the states reachable via Epsilon transitions from current set
    private Set<State> getEpsilonClosure(Set<State> currentStates){
        Set<State> closure = new HashSet<>(currentStates);
        Stack<State> stack = new Stack<>();
        stack.addAll(currentStates);

        while(!stack.isEmpty()){
            State current = stack.pop();

            for(Transition t: current.transitions){
                if(t.label == null && !closure.contains(t.target)){
                    closure.add(t.target);
                    stack.push(t.target);
                }
            }
        }

        return closure;
    }

    // Checks if the string matches the generated pattern from regular expression
    public boolean match(NFAFragment nfa, String input){
        Set<State> currentStates = new HashSet<>();
        currentStates.add(nfa.start);

        currentStates = getEpsilonClosure(currentStates);

        for(char c: input.toCharArray()){
            String symbol = String.valueOf(c);
            Set<State> nextStates = new HashSet<>();

            for(State s: currentStates){
                for(Transition t: s.transitions){
                    if(symbol.equals(t.label)){
                        nextStates.add(t.target);
                    }
                }
            }
            if(nextStates.isEmpty()){
                return false;
            }

            currentStates = getEpsilonClosure(nextStates);
        }

        for(State s: currentStates){
            if(s.isFinal){
                return true;
            }
        }

        return currentStates.contains(nfa.end);
    }

    // Returns the simulation of the comparison
    public SimulationTrace simulateWithTrace(NFAFragment nfa, String input){
        SimulationTrace trace = new SimulationTrace();
        trace.steps = new ArrayList<>();

        Set<State> currentStates = new HashSet<>();
        currentStates.add(nfa.start);
        currentStates = getEpsilonClosure(currentStates);

        trace.steps.add(createStep("START", currentStates));

        for(char c: input.toCharArray()){
            String symbol = String.valueOf(c);
            Set<State> nextStates = new HashSet<>();

            for(State s: currentStates){
                for(Transition t: s.transitions){
                    if(symbol.equals(t.label)){
                        nextStates.add(t.target);
                    }
                }
            }

            currentStates = getEpsilonClosure(nextStates);
            trace.steps.add(createStep(symbol, currentStates));
        }

        boolean isMatch = false;
        for(State s: currentStates){
            if(s.isFinal || s == nfa.end){
                isMatch = true;
            }
        }
        trace.isMatch = isMatch;
        return trace;
    }

    private SimulationTrace.Step createStep(String charRead, Set<State> states){
        SimulationTrace.Step step = new SimulationTrace.Step();
        step.inputChar = charRead;
        step.activeStates = states.stream().map(s -> s.id).collect(Collectors.toSet());
        return step;
    }

}
