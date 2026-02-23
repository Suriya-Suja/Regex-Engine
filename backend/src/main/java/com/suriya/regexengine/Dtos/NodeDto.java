package com.suriya.regexengine.Dtos;

import lombok.Data;

@Data
public class NodeDto {
    public int id;
    public String label;
    public boolean isFinal;
    public boolean isStart;
}
