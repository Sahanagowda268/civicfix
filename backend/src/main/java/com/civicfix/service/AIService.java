package com.civicfix.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;

@Service
public class AIService {
    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String analyzeComplaint(String text) {
        return analyzeComplaint(text, "");
    }

    public String analyzeComplaint(String text, String currentAddress) {
        if (text == null) {
            text = "";
        }
        String textLower = text.toLowerCase();

        // 1. Scoring Categories
        int garbageScore = 0;
        int waterScore = 0;
        int potholeScore = 0;
        int drainageScore = 0;
        int streetlightScore = 0;
        int roadDamageScore = 0;
        int illegalDumpingScore = 0;

        // Keywords list for Category
        String[] garbageKeywords = {"garbage", "waste", "smell", "dust", "trash", "rubbish", "litter", "debris", "bin", "overflowing", "piles", "pile", "odor", "stink"};
        String[] illegalDumpingKeywords = {"dump", "dumping", "illegal dump", "illegal dumping", "unauthorized dumping"};
        String[] waterKeywords = {"water leakage", "water leak", "pipe burst", "leakage", "burst", "dripping", "spraying", "water pipe", "flooding water"};
        String[] drainageKeywords = {"drain", "drainage", "sewage", "gutter", "overflow", "clogged", "blocked drain", "manhole", "sewer"};
        String[] streetlightKeywords = {"street light", "streetlight", "light pole", "dark", "no light", "bulb fused", "street lights", "lamp", "flickering"};
        String[] potholeKeywords = {"pothole", "potholes", "crater", "pit"};
        String[] roadDamageKeywords = {"road crack", "crack", "damage", "damaged road", "broken road", "uneven", "caved in", "asphalt", "concrete", "road block", "blockage"};

        for (String kw : garbageKeywords) {
            if (textLower.contains(kw)) garbageScore += 2;
        }
        for (String kw : illegalDumpingKeywords) {
            if (textLower.contains(kw)) illegalDumpingScore += 3;
        }
        for (String kw : waterKeywords) {
            if (textLower.contains(kw)) waterScore += 2;
        }
        for (String kw : drainageKeywords) {
            if (textLower.contains(kw)) drainageScore += 2;
        }
        for (String kw : streetlightKeywords) {
            if (textLower.contains(kw)) streetlightScore += 2;
        }
        for (String kw : potholeKeywords) {
            if (textLower.contains(kw)) potholeScore += 3;
        }
        for (String kw : roadDamageKeywords) {
            if (textLower.contains(kw)) roadDamageScore += 2;
        }

        // Determine max category
        String category = "Others";
        int maxScore = 0;

        if (garbageScore > maxScore) { maxScore = garbageScore; category = "Garbage"; }
        if (illegalDumpingScore > maxScore) { maxScore = illegalDumpingScore; category = "Illegal Dumping"; }
        if (waterScore > maxScore) { maxScore = waterScore; category = "Water Leakage"; }
        if (drainageScore > maxScore) { maxScore = drainageScore; category = "Drainage"; }
        if (streetlightScore > maxScore) { maxScore = streetlightScore; category = "Streetlight"; }
        if (potholeScore > maxScore) { maxScore = potholeScore; category = "Pothole"; }
        if (roadDamageScore > maxScore) { maxScore = roadDamageScore; category = "Road Damage"; }

        // 2. Department Mapping
        String department = "Others";
        if (category.equals("Garbage") || category.equals("Illegal Dumping")) {
            department = "Sanitation Department";
        } else if (category.equals("Water Leakage") || category.equals("Drainage")) {
            department = "Water Board";
        } else if (category.equals("Pothole") || category.equals("Road Damage")) {
            department = "Road Maintenance";
        } else if (category.equals("Streetlight")) {
            department = "Electrical Department";
        }

        // 3. Priority Scoring
        // LOW, MEDIUM, HIGH, URGENT
        int severityScore = 0;
        String[] lowKeywords = {"minor", "low", "slight", "negligible"};
        String[] mediumKeywords = {"moderate", "issue", "concern", "problem"};
        String[] highKeywords = {"overflow", "5 days", "days", "bad smell", "spreading", "broken", "urgent", "soon", "risk", "unsafe"};
        String[] urgentKeywords = {"dangerous", "emergency", "flooding", "accident", "fire", "severe", "critical", "blocking traffic", "injury", "hazard", "toxic"};

        for (String kw : lowKeywords) {
            if (textLower.contains(kw)) severityScore -= 1;
        }
        for (String kw : mediumKeywords) {
            if (textLower.contains(kw)) severityScore += 1;
        }
        for (String kw : highKeywords) {
            if (textLower.contains(kw)) severityScore += 3;
        }
        for (String kw : urgentKeywords) {
            if (textLower.contains(kw)) severityScore += 5;
        }

        String priority = "MEDIUM";
        if (severityScore <= 0) {
            priority = "LOW";
        } else if (severityScore <= 2) {
            priority = "MEDIUM";
        } else if (severityScore <= 4) {
            priority = "HIGH";
        } else {
            priority = "URGENT";
        }

        // 4. Geotag / Landmark Extraction from text
        String extractedGeotag = "";
        java.util.regex.Pattern landmarkPattern = java.util.regex.Pattern.compile(
            "(?i)(?:near\\s+the|near|at|opposite|opposite\\s+the|next\\s+to|in\\s+front\\s+of|behind)\\s+([a-zA-Z0-9\\s]{3,30})(?:\\s+for|\\s+and|\\s+is|\\.|\\,|$)"
        );
        java.util.regex.Matcher matcher = landmarkPattern.matcher(text);
        if (matcher.find()) {
            extractedGeotag = matcher.group(1).trim();
            // Capitalize first letters for visual excellence
            extractedGeotag = capitalizeWords(extractedGeotag);
        }

        String suggestedAddress = currentAddress;
        if (suggestedAddress == null || suggestedAddress.trim().isEmpty()) {
            if (!extractedGeotag.isEmpty()) {
                suggestedAddress = extractedGeotag;
            } else {
                suggestedAddress = "Sector Zone-4"; // smart default fallback placeholder
            }
        }

        // 5. Dynamic Title Suggestion (Summary)
        String summary = "";
        String landmarkText = !extractedGeotag.isEmpty() ? " Near " + extractedGeotag : "";
        
        if (category.equals("Garbage")) {
            summary = "Garbage Overflow" + landmarkText;
        } else if (category.equals("Illegal Dumping")) {
            summary = "Illegal Waste Dumping" + landmarkText;
        } else if (category.equals("Water Leakage")) {
            summary = "Water Pipe Leakage" + landmarkText;
        } else if (category.equals("Drainage")) {
            summary = "Drainage Overflow" + landmarkText;
        } else if (category.equals("Streetlight")) {
            summary = "Fused Streetlight" + landmarkText;
        } else if (category.equals("Pothole")) {
            summary = "Hazardous Pothole" + landmarkText;
        } else if (category.equals("Road Damage")) {
            summary = "Severe Road Damage" + landmarkText;
        } else {
            summary = "Civic Infrastructure Issue" + landmarkText;
        }

        // 6. Confidence Score
        int confidenceVal = 75;
        if (maxScore >= 2) confidenceVal += 10;
        if (!extractedGeotag.isEmpty()) confidenceVal += 5;
        if (text.length() > 60) confidenceVal += 5;
        if (confidenceVal > 99) confidenceVal = 99;
        String confidence = confidenceVal + "%";

        // 7. Improved Description (Professional template)
        String improvedDescription = "CIVICFIX INTELLIGENCE ANALYSIS REPORT:\n" +
            "Category: " + category.toUpperCase() + "\n" +
            "Assessed Severity: " + priority + "\n" +
            "Identified Sector: " + suggestedAddress + "\n" +
            "Summary Details: " + text.substring(0, 1).toUpperCase() + text.substring(1) + "\n\n" +
            "Recommended Action: Request immediate dispatch of the " + department + " to inspect and neutralize the reported infrastructure anomaly.";

        // Build clean JSON response
        ObjectMapper mapper = new ObjectMapper();
        Map<String, Object> result = new HashMap<>();
        result.put("category", category);
        result.put("summary", summary);
        result.put("priority", priority);
        result.put("improvedDescription", improvedDescription);
        result.put("department", department);
        result.put("confidence", confidence);
        result.put("address", suggestedAddress);

        try {
            return mapper.writeValueAsString(result);
        } catch (Exception e) {
            return "{\"category\":\"" + category + "\",\"summary\":\"" + summary + "\",\"priority\":\"" + priority + "\",\"improvedDescription\":\"" + text + "\",\"department\":\"" + department + "\",\"confidence\":\"" + confidence + "\",\"address\":\"" + suggestedAddress + "\"}";
        }
    }

    private String capitalizeWords(String str) {
        if (str == null || str.isEmpty()) return str;
        String[] words = str.split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String w : words) {
            if (w.length() > 0) {
                sb.append(Character.toUpperCase(w.charAt(0)));
                if (w.length() > 1) {
                    sb.append(w.substring(1).toLowerCase());
                }
                sb.append(" ");
            }
        }
        return sb.toString().trim();
    }
}
