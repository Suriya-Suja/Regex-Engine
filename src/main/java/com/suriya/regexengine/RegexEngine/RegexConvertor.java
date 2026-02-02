package com.suriya.regexengine.RegexEngine;

import org.springframework.stereotype.Service;

import java.util.Stack;

@Service
public class RegexConvertor {
    public String insertConcatOperator(String regex){
        StringBuilder sb = new StringBuilder();

        for(int i=0; i<regex.length(); i++){
            char c1 =  regex.charAt(i);
            sb.append(c1);

            if(i+1 < regex.length()){
                char c2 = regex.charAt(i+1);

                boolean isEnd = (c1 != '(' && c1 != '|');
                boolean isStart = (c2 != ')' && c2 != '*' && c2 != '|');
                if(isEnd && isStart){
                    sb.append('.');
                }
            }
        }

        return sb.toString();
    }

    public String toPostfix(String regex) {
        String infix = insertConcatOperator(regex);
        StringBuilder sb = new StringBuilder();
        Stack<Character> stack = new Stack<>();

        for (char c : infix.toCharArray()) {
            if(c == '('){
                stack.push(c);
            }
            else if(c == ')'){
                while(!stack.isEmpty() && stack.peek() != '('){
                    sb.append(stack.pop());
                }
                if(!stack.isEmpty()) stack.pop();
            }
            else if(c == '*' || c == '|' || c == '.'){
                while(!stack.isEmpty() && getPrecedence(c) <= getPrecedence(stack.peek())){
                    sb.append(stack.pop());
                }
                stack.push(c);
            }
            else{
                sb.append(c);
            }
        }

        while (!stack.isEmpty()) {
            sb.append(stack.pop());
        }

        return sb.toString();

    }

    private int getPrecedence(char ch){
        return switch (ch) {
            case '*' -> 3;
            case '.' -> 2;
            case '|' -> 1;
            default -> -1;
        };
    }
}
