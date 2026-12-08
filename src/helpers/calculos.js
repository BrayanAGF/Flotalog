const TASA_IVA = 0.16

// Redondea a 2 decimales para evitar residuos de punto flotante
export function calcularIva(importe) {
    return Math.round(importe * TASA_IVA * 100) / 100
}

// Suma los gastos por concepto y los ordena de mayor a menor total
export function desglosarGastos(gastos) {
    const totales = {}
    for (const gasto of gastos) {
        totales[gasto.concepto] = (totales[gasto.concepto] ?? 0) + gasto.monto
    }
    return Object.entries(totales)
        .map(([concepto, total]) => ({ concepto, total: Math.round(total * 100) / 100 }))
        .sort((a, b) => b.total - a.total)
}

// No redondea; el redondeo lo hace el formato al mostrar
export function calcularRendimiento({ kmInicial, kmFinal, litros, peso }, totalDiesel) {
    const kmRecorridos = kmFinal - kmInicial

    return {
        kmRecorridos,
        kmPorLitro: kmRecorridos / litros,
        litrosPorKm: litros / kmRecorridos,
        costoPorKm: totalDiesel / kmRecorridos,
        toneladasKmPorLitro: peso === null ? null : (peso / 1000) * kmRecorridos / litros
    }
}
