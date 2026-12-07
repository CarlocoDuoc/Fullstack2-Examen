package com.azucarloco.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RunValidatorTest {

    @Test
    void aceptaRunsConDigitoVerificadorCorrecto() {
        assertTrue(RunValidator.esValido("111111111"));
        assertTrue(RunValidator.esValido("123456785"));
        assertTrue(RunValidator.esValido("187654327"));
        assertTrue(RunValidator.esValido("190110222"));
    }

    @Test
    void rechazaDigitoVerificadorIncorrecto() {
        assertFalse(RunValidator.esValido("123456780"));
        assertFalse(RunValidator.esValido("19011022K"));
    }

    @Test
    void rechazaFormatosInvalidos() {
        assertFalse(RunValidator.esValido(null));
        assertFalse(RunValidator.esValido("12.345.678-5"));
        assertFalse(RunValidator.esValido("1234"));
        assertFalse(RunValidator.esValido("abcdefghi"));
    }

    @Test
    void calculaDigitoVerificador() {
        assertEquals('5', RunValidator.calcularDv("12345678"));
        assertEquals('7', RunValidator.calcularDv("18765432"));
        assertEquals('2', RunValidator.calcularDv("19011022"));
    }
}
