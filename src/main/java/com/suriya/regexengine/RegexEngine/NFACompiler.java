package com.suriya.regexengine.RegexEngine;

import org.springframework.stereotype.Component;

import java.util.Stack;

@Component
public class NFACompiler {

    public NFAFragment compile(String postfixRegex){
        Stack<NFAFragment> stack = new Stack<>();

        for(char c: postfixRegex.toCharArray()){
            if(c == '*'){
                NFAFragment frag = stack.pop();
                stack.push(star(frag));
            }
            else if(c == '|'){
                NFAFragment right = stack.pop();
                NFAFragment left = stack.pop();
                stack.push(union(left, right));
            }
            else if(c == '.'){
                NFAFragment right = stack.pop();
                NFAFragment left = stack.pop();
                stack.push(concat(left, right));
            }
            else{
                stack.push(createSymbol(String.valueOf(c)));
            }
        }

        return stack.pop();
    }

    public NFAFragment createSymbol(String symbol){

        State start = new State();
        State end = new State();

        Transition t = new Transition();
        t.label = symbol;
        t.source = start;
        t.target = end;

        start.transitions.add(t);

        NFAFragment fragment = new NFAFragment();
        fragment.start = start;
        fragment.end = end;

        return fragment;
    }

    public NFAFragment concat(NFAFragment first, NFAFragment second){

        Transition t = new Transition();
        t.label = null;
        t.source = first.end;
        t.target = second.start;

        first.end.transitions.add(t);
        first.end.isFinal = false;

        NFAFragment newFragment = new NFAFragment();
        newFragment.start = first.start;
        newFragment.end = second.end;

        return newFragment;
    }

    public NFAFragment union(NFAFragment first, NFAFragment second){

        State newStart = new State();
        State newEnd = new State();

        addEpsilon(newStart, first.start);
        addEpsilon(newStart, second.start);

        addEpsilon(first.end, newEnd);
        addEpsilon(second.end, newEnd);

        first.end.isFinal = false;
        second.end.isFinal = false;

        NFAFragment newFragment = new NFAFragment();
        newFragment.start = newStart;
        newFragment.end = newEnd;

        return newFragment;
    }

    public NFAFragment star(NFAFragment fragment){

        State newStart = new State();
        State newEnd = new State();

        addEpsilon(newStart, fragment.start);
        addEpsilon(newStart, newEnd);
        addEpsilon(fragment.end, fragment.start);
        addEpsilon(fragment.end, newEnd);

        fragment.end.isFinal = false;

        NFAFragment newFragment = new NFAFragment();
        newFragment.start = newStart;
        newFragment.end = newEnd;

        return newFragment;
    }

    private void addEpsilon(State first, State second){
        Transition t = new Transition();
        t.label = null;
        t.source = first;
        t.target = second;
        first.transitions.add(t);
    }
}
