package com.starfinance.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.starfinance.dto.GoldRateResponse;
import com.starfinance.entity.GoldRate;
import com.starfinance.repository.GoldRateRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BullionService {

    private static final Logger log = LoggerFactory.getLogger(BullionService.class);
    private static final String GOLD_API_URL = "https://api.gold-api.com/price/XAU/INR";
    // Daily price on a CDN, used when the main API is unreachable
    private static final String BACKUP_API_URL =
            "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.min.json";
    private static final Duration REFRESH_AFTER = Duration.ofHours(6);
    private static final Duration LIVE_FOR = Duration.ofHours(12);
    private static final double TROY_OUNCE_TO_GRAMS = 31.1034768;

    private final GoldRateRepository goldRateRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = createRestTemplate();

    /** When a market price was last stored; null until the first success after startup. */
    private volatile Instant lastMarketUpdate;

    /**
     * Fetch all current rates from database (or populate if empty).
     */
    public List<GoldRateResponse> getAllRates() {
        List<GoldRate> entities = goldRateRepository.findAll();
        if (entities.isEmpty()) {
            refreshLiveGoldRates();
            entities = goldRateRepository.findAll();
        }

        boolean live = updatedWithin(LIVE_FOR);
        return entities.stream()
                .map(entity -> new GoldRateResponse(
                        entity.getKaratLabel(),
                        entity.getRatePerGram().doubleValue(),
                        live
                ))
                .toList();
    }

    @PostConstruct
    public void init() {
        refreshLiveGoldRates();
    }

    /**
     * Refresh every 6 hours. Checking every 10 minutes means a failed refresh is retried soon.
     */
    @Scheduled(fixedRate = 600000)
    public void scheduledUpdate() {
        if (!updatedWithin(REFRESH_AFTER)) {
            refreshLiveGoldRates();
        }
    }

    /**
     * Store the current market price, trying the backup source if the main one fails.
     */
    public synchronized void refreshLiveGoldRates() {
        Double ouncePrice = fetchMainPrice();
        if (ouncePrice == null) {
            ouncePrice = fetchBackupPrice();
        }
        if (ouncePrice == null) {
            log.error("No gold price source is reachable. Keeping the stored rates.");
            ensureFallbackSeedRates();
            return;
        }

        // Indian retail gold benchmark typically includes domestic customs/duties (~5.5%)
        double benchmark24K = Math.round(ouncePrice / TROY_OUNCE_TO_GRAMS * 1.055);
        for (int karat : new int[]{24, 22, 18, 14, 8}) {
            updateOrInsertRate(karat + " Karat", BigDecimal.valueOf(Math.round(benchmark24K * karat / 24.0)));
        }
        lastMarketUpdate = Instant.now();
        log.info("Updated gold rates from the market. 24K: INR {}/g", benchmark24K);
    }

    private Double fetchMainPrice() {
        try {
            return positivePrice(fetchJson(GOLD_API_URL).path("price"));
        } catch (Exception e) {
            log.warn("Main gold price source failed: {}", e.getMessage());
            return null;
        }
    }

    private Double fetchBackupPrice() {
        try {
            JsonNode root = fetchJson(BACKUP_API_URL);
            LocalDate date = LocalDate.parse(root.path("date").asText());
            if (date.isBefore(LocalDate.now(ZoneOffset.UTC).minusDays(3))) {
                throw new IllegalStateException("price is out of date: " + date);
            }
            return positivePrice(root.path("xau").path("inr"));
        } catch (Exception e) {
            log.warn("Backup gold price source failed: {}", e.getMessage());
            return null;
        }
    }

    private JsonNode fetchJson(String url) throws Exception {
        String body = restTemplate.getForObject(url, String.class);
        if (body == null || body.isBlank()) {
            throw new IllegalStateException("empty response");
        }
        return objectMapper.readTree(body);
    }

    private static double positivePrice(JsonNode price) {
        if (!price.isNumber() || price.asDouble() <= 0) {
            throw new IllegalStateException("no usable price in response");
        }
        return price.asDouble();
    }

    private boolean updatedWithin(Duration age) {
        Instant updated = lastMarketUpdate;
        return updated != null && updated.isAfter(Instant.now().minus(age));
    }

    private static RestTemplate createRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(10));
        return new RestTemplate(factory);
    }

    private void updateOrInsertRate(String karatLabel, BigDecimal ratePerGram) {
        Optional<GoldRate> existing = goldRateRepository.findByKaratLabel(karatLabel);
        GoldRate rate;
        if (existing.isPresent()) {
            rate = existing.get();
            rate.setRatePerGram(ratePerGram.setScale(2, RoundingMode.HALF_UP));
        } else {
            rate = new GoldRate();
            rate.setKaratLabel(karatLabel);
            rate.setRatePerGram(ratePerGram.setScale(2, RoundingMode.HALF_UP));
        }
        goldRateRepository.save(rate);
    }

    private void ensureFallbackSeedRates() {
        if (goldRateRepository.count() == 0) {
            log.info("No gold rates in database. Seeding standard benchmarks.");
            updateOrInsertRate("24 Karat", BigDecimal.valueOf(9150.00));
            updateOrInsertRate("22 Karat", BigDecimal.valueOf(8380.00));
            updateOrInsertRate("18 Karat", BigDecimal.valueOf(6860.00));
            updateOrInsertRate("14 Karat", BigDecimal.valueOf(5330.00));
            updateOrInsertRate("8 Karat",  BigDecimal.valueOf(3050.00));
        }
    }
}