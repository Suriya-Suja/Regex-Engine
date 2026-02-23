package com.suriya.regexengine.Dtos;

import lombok.Data;

@Data
public class EdgeDto {
    public String id;
    public int source;
    public int target;
    public String label;
}
