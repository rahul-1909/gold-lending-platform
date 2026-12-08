package com.starfinance.service;

import com.starfinance.dto.GoldRateResponse;
import com.starfinance.entity.GoldRate;
import com.starfinance.repository.GoldRateRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class BullionServiceTest {

    private final Map<String, GoldRate> stored = new LinkedHashMap<>();
    private BullionService service;
    private MockRestServiceServer server;

    @BeforeEach
    void setUp() {
        GoldRateRepository repository = mock(GoldRateRepository.class);
        when(repository.findAll()).thenAnswer(i -> new ArrayList<>(stored.values()));
        when(repository.count()).thenAnswer(i -> (long) stored.size());
        when(repository.findByKaratLabel(anyString()))
                .thenAnswer(i -> Optional.ofNullable(stored.get(i.<String>getArgument(0))));
        when(repository.save(any(GoldRate.class))).thenAnswer(i -> {
            GoldRate rate = i.getArgument(0);
            stored.put(rate.getKaratLabel(), rate);
            return rate;
        });
        service = new BullionService(repository);
        server = MockRestServiceServer.bindTo(
                (RestTemplate) ReflectionTestUtils.getField(service, "restTemplate")).build();
    }

    private void mainFails() {
        server.expect(requestTo(containsString("gold-api.com"))).andRespond(withServerError());
    }

    private void backupReturns(LocalDate date) {
        server.expect(requestTo(containsString("currency-api"))).andRespond(withSuccess(
                "{\"date\":\"" + date + "\",\"xau\":{\"inr\":311034.768}}", MediaType.APPLICATION_JSON));
    }

    private GoldRateResponse rate24K() {
        return service.getAllRates().stream().filter(r -> r.getKarat().equals("24 Karat")).findFirst().orElseThrow();
    }

    @Test
    void usesMainSourceAndDoesNotRefetchWhileFresh() {
        server.expect(requestTo(containsString("gold-api.com")))
                .andRespond(withSuccess("{\"price\":311034.768}", MediaType.APPLICATION_JSON));
        service.init();
        service.scheduledUpdate();
        assertEquals(10550.0, rate24K().getRatePerGram());
        assertTrue(rate24K().isLive());
        assertEquals(5, stored.size());
        server.verify();
    }

    @Test
    void usesBackupWhenMainFails() {
        mainFails();
        backupReturns(LocalDate.now(ZoneOffset.UTC));
        service.init();
        assertEquals(10550.0, rate24K().getRatePerGram());
        assertTrue(rate24K().isLive());
    }

    @Test
    void fallbackIsNotLiveAndNextCheckRetries() {
        mainFails();
        backupReturns(LocalDate.now(ZoneOffset.UTC).minusDays(30));
        server.expect(requestTo(containsString("gold-api.com")))
                .andRespond(withSuccess("{\"price\":311034.768}", MediaType.APPLICATION_JSON));
        service.init();
        assertEquals(9150.0, rate24K().getRatePerGram());
        assertFalse(rate24K().isLive());

        service.scheduledUpdate();
        assertEquals(10550.0, rate24K().getRatePerGram());
        assertTrue(rate24K().isLive());
    }
}
