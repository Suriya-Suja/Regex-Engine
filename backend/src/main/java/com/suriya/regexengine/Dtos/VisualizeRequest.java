package com.suriya.regexengine.Dtos;

import lombok.Data;

@Data
public class VisualizeRequest {
    public String regex;
    public String testString;
}
