package com.azucarloco.util;

/** Valida el RUN chileno (sin puntos ni guion, ej. 19011022K) calculando el dígito verificador. */
public final class RunValidator {

    private RunValidator() {
    }

    public static boolean esValido(String run) {
        if (run == null || !run.matches("^\\d{6,8}[0-9kK]$")) {
            return false;
        }
        String cuerpo = run.substring(0, run.length() - 1);
        char dvIngresado = Character.toUpperCase(run.charAt(run.length() - 1));
        return calcularDv(cuerpo) == dvIngresado;
    }

    public static char calcularDv(String cuerpo) {
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = (multiplicador == 7) ? 2 : multiplicador + 1;
        }
        int resto = 11 - (suma % 11);
        if (resto == 11) return '0';
        if (resto == 10) return 'K';
        return (char) ('0' + resto);
    }
}
