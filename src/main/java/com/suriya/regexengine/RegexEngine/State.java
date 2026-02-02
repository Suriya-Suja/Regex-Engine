package com.suriya.regexengine.RegexEngine;

import java.util.ArrayList;
import java.util.List;

public class State {
    public int id;
    public List<Transition> transitions = new ArrayList<>();
    public boolean isFinal;
    public boolean isStart;

    private static int idCounter = 0;

    public State() {
        this.id = idCounter++;
    }
    public static void resetCounter(){
        idCounter = 0;
    }
}
