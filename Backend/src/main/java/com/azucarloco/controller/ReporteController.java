package com.azucarloco.controller;

import com.azucarloco.dto.Dtos.ReporteResponse;
import com.azucarloco.service.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reportes")
@Tag(name = "Reportes", description = "Indicadores para el dashboard (solo administrador)")
public class ReporteController {

    private final ReporteService reporteService;

    public ReporteController(ReporteService reporteService) {
        this.reporteService = reporteService;
    }

    @GetMapping("/resumen")
    @Operation(summary = "Resumen de ventas, inventario y productos más vendidos")
    public ReporteResponse resumen() {
        return reporteService.resumen();
    }
}
