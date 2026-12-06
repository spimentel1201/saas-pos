import { Controller, Get, Param, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';
import { TenantRequired } from '../../../../shared/infrastructure/multi-tenant/tenant-required.decorator.js';
import { SettingsUseCases } from '../../../configuration/application/use-cases/config.use-case.js';
import { CashReportUseCases } from '../../application/use-cases/cash-report.use-case.js';
import { CategorySalesUseCases } from '../../application/use-cases/category-sales.use-case.js';
import { DailySalesUseCases } from '../../application/use-cases/daily-sales.use-case.js';
import { DashboardUseCases } from '../../application/use-cases/dashboard.use-case.js';
import { InventoryValuationUseCases } from '../../application/use-cases/inventory-valuation.use-case.js';
import { PaymentMethodSalesUseCases } from '../../application/use-cases/payment-method-sales.use-case.js';
import { ProductSalesUseCases } from '../../application/use-cases/product-sales.use-case.js';
import type {
  CashSummaryReport,
  CategorySalesReport,
  DailySalesReport,
  InventoryValuationReport,
  PaymentMethodReport,
  TopProduct,
} from '../../domain/entities/report.entities.js';
import {
  cashReportTemplate,
  categorySalesTemplate,
  dailySalesTemplate,
  inventoryValuationTemplate,
  paymentMethodTemplate,
  productSalesTemplate,
} from '../templates/excel-templates.js';
import {
  type PdfBrand,
  type PdfColumn,
  type PdfSummaryItem,
  buildReportPdf,
  formatDateCell,
  money,
} from '../templates/pdf-templates.js';

@ApiTags('reports')
@ApiBearerAuth('access-token')
@Controller('reports')
@TenantRequired()
export class ReportsController {
  constructor(
    private readonly dashboardUseCases: DashboardUseCases,
    private readonly dailySalesUseCases: DailySalesUseCases,
    private readonly productSalesUseCases: ProductSalesUseCases,
    private readonly categorySalesUseCases: CategorySalesUseCases,
    private readonly paymentMethodSalesUseCases: PaymentMethodSalesUseCases,
    private readonly inventoryValuationUseCases: InventoryValuationUseCases,
    private readonly cashReportUseCases: CashReportUseCases,
    private readonly settingsUseCases: SettingsUseCases,
  ) {}

  private async getBrand(): Promise<PdfBrand> {
    try {
      const setting = await this.settingsUseCases.getByKey('ticket_header');
      const value = (setting.value ?? {}) as Record<string, unknown>;
      const name = typeof value.businessName === 'string' ? value.businessName.trim() : '';
      return {
        businessName: name || 'Salkhi',
        logoUrl: typeof value.logoUrl === 'string' ? value.logoUrl : undefined,
        address: typeof value.address === 'string' ? value.address : undefined,
        phone: typeof value.phone === 'string' ? value.phone : undefined,
        ruc: typeof value.ruc === 'string' ? value.ruc : undefined,
      };
    } catch {
      return { businessName: 'Salkhi' };
    }
  }

  private periodLabel(from?: string, to?: string): string {
    if (from && to) return `${formatDateCell(from)} — ${formatDateCell(to)}`;
    if (from) return `Desde ${formatDateCell(from)}`;
    if (to) return `Hasta ${formatDateCell(to)}`;
    return 'Todo el periodo';
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'KPIs del dashboard' })
  async getDashboard() {
    return this.dashboardUseCases.getKPIs();
  }

  @Get('dashboard/heatmap')
  @ApiOperation({ summary: 'Heatmap de ventas por hora' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async getHeatmap(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.dashboardUseCases.getHourlyHeatmap({ branchId, from, to });
  }

  @Get('sales/daily')
  @ApiOperation({ summary: 'Ventas diarias' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async getDailySales(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.dailySalesUseCases.execute({ branchId, from, to });
  }

  @Get('sales/by-product')
  @ApiOperation({ summary: 'Ventas por producto (top productos)' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getSalesByProduct(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: number,
  ) {
    return this.productSalesUseCases.execute({ branchId, from, to, limit });
  }

  @Get('sales/by-category')
  @ApiOperation({ summary: 'Ventas por categoria' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async getSalesByCategory(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.categorySalesUseCases.execute({ branchId, from, to });
  }

  @Get('sales/by-payment')
  @ApiOperation({ summary: 'Ventas por metodo de pago' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async getSalesByPayment(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.paymentMethodSalesUseCases.execute({ branchId, from, to });
  }

  @Get('inventory/valuation')
  @ApiOperation({ summary: 'Inventario valorizado' })
  @ApiQuery({ name: 'branchId', required: false })
  async getInventoryValuation(@Query('branchId') branchId?: string) {
    return this.inventoryValuationUseCases.execute(branchId);
  }

  @Get('cash')
  @ApiOperation({ summary: 'Reporte de caja' })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async getCashReport(
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.cashReportUseCases.execute({ branchId, from, to });
  }

  @Get('export/:type')
  @ApiOperation({ summary: 'Exportar reporte a Excel' })
  @ApiParam({
    name: 'type',
    enum: ['daily-sales', 'by-category', 'by-product', 'by-payment', 'inventory', 'cash'],
  })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async exportExcel(
    @Param('type') type: string,
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Res({ passthrough: true }) res?: FastifyReply,
  ) {
    let workbook: import('exceljs').Workbook;
    let filename: string;

    const filter = { branchId, from, to };

    switch (type) {
      case 'daily-sales': {
        const data = await this.dailySalesUseCases.execute(filter);
        workbook = await dailySalesTemplate(data);
        filename = 'ventas-diarias.xlsx';
        break;
      }
      case 'by-category': {
        const data = await this.categorySalesUseCases.execute(filter);
        workbook = await categorySalesTemplate(data);
        filename = 'ventas-por-categoria.xlsx';
        break;
      }
      case 'by-product': {
        const data = await this.productSalesUseCases.execute({ ...filter, limit: 20 });
        workbook = await productSalesTemplate(data);
        filename = 'top-productos.xlsx';
        break;
      }
      case 'by-payment': {
        const data = await this.paymentMethodSalesUseCases.execute(filter);
        workbook = await paymentMethodTemplate(data);
        filename = 'ventas-por-metodo.xlsx';
        break;
      }
      case 'inventory': {
        const data = await this.inventoryValuationUseCases.execute(branchId);
        workbook = await inventoryValuationTemplate(data);
        filename = 'inventario-valorizado.xlsx';
        break;
      }
      case 'cash': {
        const data = await this.cashReportUseCases.execute(filter);
        workbook = await cashReportTemplate(data);
        filename = 'reporte-caja.xlsx';
        break;
      }
      default:
        res?.code(400).send({ message: `Tipo de exportacion no soportado: ${type}` });
        return;
    }

    const buffer = await workbook.xlsx.writeBuffer();
    res?.header(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res?.header('Content-Disposition', `attachment; filename="${filename}"`);
    return buffer;
  }

  @Get('pdf/:type')
  @ApiOperation({ summary: 'Exportar cualquier reporte a PDF' })
  @ApiParam({
    name: 'type',
    enum: ['daily-sales', 'by-category', 'by-product', 'by-payment', 'inventory', 'cash'],
  })
  @ApiQuery({ name: 'branchId', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  async exportPdf(
    @Param('type') type: string,
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Res({ passthrough: true }) res?: FastifyReply,
  ) {
    const filter = { branchId, from, to };
    const brand = await this.getBrand();
    const base = {
      period: this.periodLabel(from, to),
      brand,
      generatedAt: new Date(),
    };
    let buffer: Buffer;
    let filename: string;

    switch (type) {
      case 'daily-sales': {
        const data = await this.dailySalesUseCases.execute(filter);
        const columns: PdfColumn<DailySalesReport>[] = [
          { header: 'Fecha', value: (r) => formatDateCell(r.day), weight: 1.1 },
          { header: 'Sucursal', value: (r) => r.branchName, weight: 1.2 },
          { header: 'Producto', value: (r) => r.productName, weight: 1.6 },
          { header: 'Categoría', value: (r) => r.categoryName, weight: 1.2 },
          { header: 'Unid.', value: (r) => r.qtySold, align: 'right', weight: 0.6 },
          { header: 'Total', value: (r) => money.format(r.grossTotal), align: 'right', weight: 1 },
          {
            header: 'Utilidad',
            value: (r) => money.format(r.grossProfit),
            align: 'right',
            weight: 1,
          },
          { header: 'Cajero', value: (r) => r.userName, weight: 1.1 },
        ];
        const summary: PdfSummaryItem[] = [
          {
            label: 'Total ventas',
            value: money.format(data.reduce((s, r) => s + r.grossTotal, 0)),
          },
          { label: 'Utilidad', value: money.format(data.reduce((s, r) => s + r.grossProfit, 0)) },
          { label: 'Unidades', value: String(data.reduce((s, r) => s + r.qtySold, 0)) },
          { label: 'Registros', value: String(data.length) },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Ventas diarias',
            description: 'Detalle de ventas por producto y fecha',
          },
          columns,
          data,
          summary,
        );
        filename = 'ventas-diarias.pdf';
        break;
      }
      case 'by-category': {
        const data = await this.categorySalesUseCases.execute(filter);
        const columns: PdfColumn<CategorySalesReport>[] = [
          { header: 'Fecha', value: (r) => formatDateCell(r.day), weight: 1.1 },
          { header: 'Sucursal', value: (r) => r.branchName, weight: 1.3 },
          { header: 'Categoría', value: (r) => r.categoryName, weight: 1.5 },
          { header: 'Unid.', value: (r) => r.qtySold, align: 'right', weight: 0.7 },
          {
            header: 'Total',
            value: (r) => money.format(r.grossTotal),
            align: 'right',
            weight: 1.1,
          },
          {
            header: 'Utilidad',
            value: (r) => money.format(r.grossProfit),
            align: 'right',
            weight: 1.1,
          },
        ];
        const summary: PdfSummaryItem[] = [
          {
            label: 'Total ventas',
            value: money.format(data.reduce((s, r) => s + r.grossTotal, 0)),
          },
          { label: 'Utilidad', value: money.format(data.reduce((s, r) => s + r.grossProfit, 0)) },
          { label: 'Unidades', value: String(data.reduce((s, r) => s + r.qtySold, 0)) },
          { label: 'Categorías', value: String(new Set(data.map((r) => r.categoryId)).size) },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Ventas por categoría',
            description: 'Distribución de ventas y utilidad por categoría',
          },
          columns,
          data,
          summary,
        );
        filename = 'ventas-por-categoria.pdf';
        break;
      }
      case 'by-product': {
        const data = await this.productSalesUseCases.execute({ ...filter, limit: 20 });
        const columns: PdfColumn<TopProduct>[] = [
          { header: 'Producto', value: (r) => r.productName, weight: 2.5 },
          { header: 'Unidades', value: (r) => r.totalSold, align: 'right', weight: 1 },
          {
            header: 'Total ventas',
            value: (r) => money.format(r.totalRevenue),
            align: 'right',
            weight: 1.3,
          },
        ];
        const summary: PdfSummaryItem[] = [
          {
            label: 'Total ventas',
            value: money.format(data.reduce((s, r) => s + r.totalRevenue, 0)),
          },
          { label: 'Unidades', value: String(data.reduce((s, r) => s + r.totalSold, 0)) },
          { label: 'Productos', value: String(data.length) },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Top productos',
            description: 'Productos con mayor facturación en el periodo',
          },
          columns,
          data,
          summary,
        );
        filename = 'top-productos.pdf';
        break;
      }
      case 'by-payment': {
        const data = await this.paymentMethodSalesUseCases.execute(filter);
        const columns: PdfColumn<PaymentMethodReport>[] = [
          { header: 'Método', value: (r) => r.methodName, weight: 2 },
          { header: 'Transacciones', value: (r) => r.transactions, align: 'right', weight: 1 },
          {
            header: 'Total',
            value: (r) => money.format(r.totalAmount),
            align: 'right',
            weight: 1.4,
          },
        ];
        const summary: PdfSummaryItem[] = [
          { label: 'Total', value: money.format(data.reduce((s, r) => s + r.totalAmount, 0)) },
          { label: 'Transacciones', value: String(data.reduce((s, r) => s + r.transactions, 0)) },
          { label: 'Métodos', value: String(data.length) },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Ventas por método de pago',
            description: 'Distribución de cobros por medio de pago',
          },
          columns,
          data,
          summary,
        );
        filename = 'ventas-por-metodo.pdf';
        break;
      }
      case 'inventory': {
        const data = await this.inventoryValuationUseCases.execute(branchId);
        const columns: PdfColumn<InventoryValuationReport>[] = [
          { header: 'Sucursal', value: (r) => r.branchName, weight: 1.3 },
          { header: 'Producto', value: (r) => r.productName, weight: 2 },
          { header: 'Cantidad', value: (r) => r.qty, align: 'right', weight: 0.8 },
          {
            header: 'Costo prom.',
            value: (r) => money.format(r.avgCost),
            align: 'right',
            weight: 1,
          },
          {
            header: 'Valorización',
            value: (r) => money.format(r.valuation),
            align: 'right',
            weight: 1.2,
          },
        ];
        const summary: PdfSummaryItem[] = [
          { label: 'Valorización', value: money.format(data.reduce((s, r) => s + r.valuation, 0)) },
          { label: 'Productos', value: String(data.length) },
          { label: 'Unidades', value: String(data.reduce((s, r) => s + r.qty, 0)) },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Inventario valorizado',
            description: 'Valor del stock por sucursal y producto',
          },
          columns,
          data,
          summary,
        );
        filename = 'inventario-valorizado.pdf';
        break;
      }
      case 'cash': {
        const data = await this.cashReportUseCases.execute(filter);
        const columns: PdfColumn<CashSummaryReport>[] = [
          { header: 'Fecha', value: (r) => formatDateCell(r.day), weight: 1.1 },
          { header: 'Sucursal', value: (r) => r.branchName, weight: 1.5 },
          { header: 'Sesiones', value: (r) => r.sessionCount, align: 'right', weight: 0.7 },
          {
            header: 'Apertura',
            value: (r) => money.format(r.totalOpening),
            align: 'right',
            weight: 1,
          },
          {
            header: 'Esperado',
            value: (r) => money.format(r.totalExpected),
            align: 'right',
            weight: 1,
          },
          {
            header: 'Contado',
            value: (r) => money.format(r.totalCollected),
            align: 'right',
            weight: 1,
          },
          {
            header: 'Diferencia',
            value: (r) => money.format(r.totalDifference),
            align: 'right',
            weight: 1,
          },
        ];
        const sum = (
          key: keyof Pick<
            CashSummaryReport,
            'totalOpening' | 'totalExpected' | 'totalCollected' | 'totalDifference'
          >,
        ) => money.format(data.reduce((s, r) => s + Number(r[key]), 0));
        const summary: PdfSummaryItem[] = [
          { label: 'Apertura', value: sum('totalOpening') },
          { label: 'Esperado', value: sum('totalExpected') },
          { label: 'Contado', value: sum('totalCollected') },
          { label: 'Diferencia', value: sum('totalDifference') },
        ];
        buffer = await buildReportPdf(
          {
            ...base,
            title: 'Reporte de caja',
            description: 'Sesiones, montos y diferencias por día',
          },
          columns,
          data,
          summary,
        );
        filename = 'reporte-caja.pdf';
        break;
      }
      default:
        res?.code(400).send({ message: `Tipo de exportacion no soportado: ${type}` });
        return;
    }

    res?.header('Content-Type', 'application/pdf');
    res?.header('Content-Disposition', `attachment; filename="${filename}"`);
    return buffer;
  }
}
