package com.internship.phishingsimulator.dto;

public class DailyStatsDTO {

    private String date;
    private Long count;

    public DailyStatsDTO(String date, Long count) {
        this.date = date;
        this.count = count;
    }

    public String getDate() {
        return date;
    }

    public Long getCount() {
        return count;
    }
}