import { calcRendimentos } from "@/lib/rendimentos";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Download, FileSpreadsheet, FileText, FileJson, Loader2, Table2 } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

interface EmendaData {
  id: string;
  numero: string;
  objeto: string;
  nome_concedente: string | null;
  nome_parlamentar?: string | null;
  nome_recebedor: string;
  cnpj_recebedor?: string | null;
  gestor_responsavel?: string | null;
  banco?: string | null;
  conta_corrente?: string | null;
  municipio: string;
  estado: string;
  valor: number;
  valor_executado: number;
  valor_repassado?: number;
  valor_empenhado?: number;
  valor_liquidado?: number;
  valor_pago?: number;
  contrapartida?: number | null;
  status: string;
  data_disponibilizacao: string;
  esfera?: string;
  tipo_concedente?: string;
  especial?: boolean;
  numero_convenio?: string | null;
  grupo_natureza_despesa?: string;
  funcao_governo?: string | null;
}

interface PrefeituraInfo {
  nome?: string;
  cnpj?: string | null;
  logo_url?: string | null;
  municipio?: string;
  estado?: string;
}

interface PublicExportDialogProps {
  emendas: EmendaData[];
  title?: string;
  prefeitura?: PrefeituraInfo | null;
}

const statusLabels: Record<string, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  em_execucao: 'Em Execução',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

const tipoConcedenteLabels: Record<string, string> = {
  parlamentar: 'Individual',
  comissao: 'Comissão',
  bancada: 'Bancada',
  outro: 'Outro',
};

const getFormaRepasse = (e: EmendaData) => {
  const manual = (e as any).forma_repasse;
  if (manual === 'transferencia_especial') return 'Transferência Especial';
  if (manual === 'convenio') return 'Convênio';
  if (manual === 'fundo_a_fundo') return 'Fundo a Fundo';
  if (e.especial) return 'Transferência Especial';
  if (e.numero_convenio) return 'Convênio';
  return 'Fundo a Fundo';
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (dateString: string) => {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateString) ? `${dateString}T12:00:00` : dateString).toLocaleDateString('pt-BR');
};

const PublicExportDialog = ({ emendas, title = 'Exportar Relatório', prefeitura }: PublicExportDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState<'csv' | 'pdf' | 'json' | 'xlsx' | null>(null);

  const buildExportRows = (ems: EmendaData[]) => ems.map((e) => ({
    'Número': e.numero || '',
    'Esfera': e.esfera === 'estadual' ? 'Estadual' : e.esfera === 'municipal' ? 'Municipal' : 'Federal',
    'Tipo': tipoConcedenteLabels[e.tipo_concedente || ''] || e.tipo_concedente || '-',
    'Autoria': e.nome_parlamentar || e.nome_concedente || '-',
    'Objeto': e.objeto,
    'Forma de Repasse': getFormaRepasse(e),
    'Nº Convênio': e.numero_convenio || '-',
    'Função de Governo': e.funcao_governo || '-',
    'GND': e.grupo_natureza_despesa || '-',
    'Concedente': e.nome_concedente || '-',
    'Recebedor': e.nome_recebedor,
    'Município/UF': `${e.municipio}/${e.estado}`,
    'Valor Previsto': Number(e.valor),
    'Valor Repassado': Number(e.valor_repassado || 0),
    'Contrapartida': Number(e.contrapartida || 0),
    'Valor Total': Number(e.valor) + Number(e.contrapartida || 0),
    'Valor Empenhado': calcRendimentos(e).valorEmpenhado,
    'Valor Liquidado': Number(e.valor_liquidado || 0),
    'Valor Pago': Number(e.valor_pago || 0),
    'Valor Executado': Number(e.valor_executado),
    'Status': statusLabels[e.status] || e.status,
    'Data Disponibilização': formatDate(e.data_disponibilizacao),
  }));

  const handleExportXLSX = () => {
    setIsExporting('xlsx');
    try {
      const rows = buildExportRows(emendas);
      const ws = XLSX.utils.json_to_sheet(rows);
      
      // Set column widths
      ws['!cols'] = [
        { wch: 18 }, { wch: 10 }, { wch: 12 }, { wch: 25 }, { wch: 40 },
        { wch: 18 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 25 },
        { wch: 25 }, { wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
        { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 18 },
      ];
      
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Emendas');
      XLSX.writeFile(wb, `relatorio-emendas-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Relatório XLSX exportado com sucesso!');
      setIsOpen(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erro ao exportar relatório');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportJSON = () => {
    setIsExporting('json');
    try {
      const jsonData = emendas.map((e) => ({
        numero: e.numero,
        esfera: e.esfera === 'estadual' ? 'Estadual' : e.esfera === 'municipal' ? 'Municipal' : 'Federal',
        tipo: tipoConcedenteLabels[e.tipo_concedente || ''] || e.tipo_concedente || '-',
        autoria: e.nome_parlamentar || e.nome_concedente || null,
        objeto: e.objeto,
        forma_repasse: getFormaRepasse(e),
        numero_convenio: e.numero_convenio || null,
        funcao_governo: e.funcao_governo || e.grupo_natureza_despesa || null,
        grupo_natureza_despesa: e.grupo_natureza_despesa || null,
        concedente: e.nome_concedente || null,
        recebedor: e.nome_recebedor,
        municipio: `${e.municipio}/${e.estado}`,
        valor_previsto: Number(e.valor),
        valor_repassado: Number(e.valor_repassado || 0),
        contrapartida: Number(e.contrapartida || 0),
        valor_total: Number(e.valor) + Number(e.contrapartida || 0),
        valor_empenhado: calcRendimentos(e).valorEmpenhado,
        valor_liquidado: Number(e.valor_liquidado || 0),
        valor_pago: Number(e.valor_pago || 0),
        valor_executado: Number(e.valor_executado),
        status: statusLabels[e.status] || e.status,
        data_disponibilizacao: e.data_disponibilizacao,
      }));
      const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `relatorio-emendas-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Relatório JSON exportado com sucesso!');
      setIsOpen(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erro ao exportar relatório');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportCSV = () => {
    setIsExporting('csv');

    try {
      const headers = ['Número', 'Esfera', 'Tipo', 'Autoria', 'Objeto', 'Forma de Repasse', 'Nº Convênio', 'Função de Governo', 'Concedente', 'Recebedor', 'Município/UF', 'Valor Previsto', 'Repassado', 'Contrapartida', 'Valor Total', 'Empenhado', 'Liquidado', 'Pago', 'Valor Executado', 'Status', 'Data Disponibilização'];
      const rows = emendas.map((e) => {
        const valorConc = Number(e.valor);
        const valorContra = Number(e.contrapartida || 0);
        return [
          e.numero,
          e.esfera === 'estadual' ? 'Estadual' : e.esfera === 'municipal' ? 'Municipal' : 'Federal',
          tipoConcedenteLabels[e.tipo_concedente || ''] || e.tipo_concedente || '-',
          `"${(e.nome_parlamentar || e.nome_concedente || '').replace(/"/g, '""')}"`,
          `"${e.objeto.replace(/"/g, '""')}"`,
          getFormaRepasse(e),
          e.numero_convenio || '-',
          `"${(e.funcao_governo || e.grupo_natureza_despesa || '-').replace(/"/g, '""')}"`,
          `"${(e.nome_concedente || '').replace(/"/g, '""')}"`,
          `"${e.nome_recebedor.replace(/"/g, '""')}"`,
          `${e.municipio}/${e.estado}`,
          valorConc,
          Number(e.valor_repassado || 0),
          valorContra,
          valorConc + valorContra,
          calcRendimentos(e).valorEmpenhado,
          Number(e.valor_liquidado || 0),
          Number(e.valor_pago || 0),
          e.valor_executado,
          statusLabels[e.status] || e.status,
          formatDate(e.data_disponibilizacao),
        ];
      });

      const csvContent = [headers.join(';'), ...rows.map((row) => row.join(';'))].join('\n');
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `relatorio-emendas-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('Relatório CSV exportado com sucesso!');
      setIsOpen(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erro ao exportar relatório');
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportPDF = () => {
    setIsExporting('pdf');

    try {
      const totals = emendas.reduce(
        (acc, e) => ({
          valorConcedente: acc.valorConcedente + Number(e.valor),
          executado: acc.executado + Number(e.valor_executado),
          contrapartida: acc.contrapartida + Number(e.contrapartida || 0),
        }),
        { valorConcedente: 0, executado: 0, contrapartida: 0 }
      );
      const valorTotal = totals.valorConcedente + totals.contrapartida;

      const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório de Emendas Parlamentares</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      padding: 20px; 
      color: #1a1a1a;
      line-height: 1.5;
    }
    .header { 
      text-align: center; 
      margin-bottom: 30px; 
      padding-bottom: 20px;
      border-bottom: 2px solid #0066cc;
    }
    .header h1 { 
      color: #0066cc; 
      font-size: 24px; 
      margin-bottom: 8px;
    }
    .header p { 
      color: #666; 
      font-size: 14px; 
    }
    .summary {
      display: flex;
      justify-content: space-around;
      margin-bottom: 30px;
      padding: 20px;
      background: #f5f7fa;
      border-radius: 8px;
    }
    .summary-item {
      text-align: center;
    }
    .summary-item .label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .summary-item .value {
      font-size: 20px;
      font-weight: bold;
      color: #0066cc;
      margin-top: 4px;
    }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      font-size: 11px;
      margin-bottom: 20px;
    }
    th { 
      background: #0066cc; 
      color: white; 
      padding: 10px 6px; 
      text-align: left;
      font-weight: 600;
    }
    td { 
      padding: 8px 6px; 
      border-bottom: 1px solid #e5e5e5;
    }
    tr:nth-child(even) { background: #f9f9f9; }
    tr:hover { background: #f0f7ff; }
    .status {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 500;
    }
    .status-pendente { background: #fef3c7; color: #92400e; }
    .status-aprovado { background: #dbeafe; color: #1e40af; }
    .status-em_execucao { background: #e0e7ff; color: #3730a3; }
    .status-concluido { background: #d1fae5; color: #065f46; }
    .status-cancelado { background: #fee2e2; color: #991b1b; }
    .text-right { text-align: right; }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e5e5;
      text-align: center;
      font-size: 11px;
      color: #666;
    }
    .compliance {
      background: #e0f2fe;
      border: 1px solid #0284c7;
      border-radius: 6px;
      padding: 12px;
      margin-top: 20px;
      font-size: 11px;
      color: #0369a1;
    }
    @page { size: A4 landscape; margin: 10mm; }
    @media print {
      body { padding: 10px; }
      .summary { break-inside: avoid; }
      tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    ${prefeitura?.nome ? `<p style="font-size: 14pt; font-weight: bold; color: #374151; margin-bottom: 2px;">${prefeitura.nome}</p>` : ''}
    ${prefeitura?.cnpj ? `<p style="font-size: 10pt; color: #6b7280; margin-bottom: 4px;">CNPJ: ${prefeitura.cnpj}</p>` : ''}
    ${prefeitura?.municipio ? `<p style="font-size: 10pt; color: #6b7280; margin-bottom: 10px;">${prefeitura.municipio}/${prefeitura.estado || 'MG'}</p>` : ''}
    <h1>Relatório de Emendas Parlamentares</h1>
    <p>Portal de Transparência - Gerado em ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
  </div>

  <div class="summary">
    <div class="summary-item">
      <div class="label">Total de Emendas</div>
      <div class="value">${emendas.length}</div>
    </div>
    <div class="summary-item">
      <div class="label">Valor Total</div>
      <div class="value">${formatCurrency(valorTotal)}</div>
    </div>
    <div class="summary-item">
      <div class="label">Concedente</div>
      <div class="value">${formatCurrency(totals.valorConcedente)}</div>
    </div>
    <div class="summary-item">
      <div class="label">Contrapartida</div>
      <div class="value">${formatCurrency(totals.contrapartida)}</div>
    </div>
    <div class="summary-item">
      <div class="label">Valor Executado</div>
      <div class="value">${formatCurrency(totals.executado)}</div>
    </div>
    <div class="summary-item">
      <div class="label">Execução</div>
      <div class="value">${valorTotal > 0 ? ((totals.executado / valorTotal) * 100).toFixed(1) : 0}%</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Número</th>
        <th>Esfera</th>
        <th>Tipo</th>
        <th>Autoria</th>
        <th>Forma Repasse</th>
        <th>Nº Convênio</th>
        <th>Objeto</th>
        <th>Recebedor</th>
        <th>CNPJ</th>
        <th>Município/UF</th>
        <th>Data Disp.</th>
        <th>Função Governo</th>
        <th class="text-right">Concedente</th>
        <th class="text-right">Contrapartida</th>
        <th class="text-right">Total</th>
        <th class="text-right">Repassado</th>
        <th class="text-right">Empenhado</th>
        <th class="text-right">Liquidado</th>
        <th class="text-right">Pago</th>
        <th class="text-right">Executado</th>
        <th class="text-right">% Exec.</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${emendas.map((e) => {
        const valorConc = Number(e.valor);
        const valorContra = Number(e.contrapartida || 0);
        const valorTot = valorConc + valorContra;
        const valorExec = Number(e.valor_executado || 0);
        const percExec = valorTot > 0 ? ((valorExec / valorTot) * 100).toFixed(1) + '%' : '0%';
        return `
        <tr>
          <td>${e.numero || '-'}</td>
          <td>${e.esfera === 'estadual' ? 'Estadual' : e.esfera === 'municipal' ? 'Municipal' : 'Federal'}</td>
          <td>${tipoConcedenteLabels[e.tipo_concedente || ''] || e.tipo_concedente || '-'}</td>
          <td>${e.nome_parlamentar || e.nome_concedente || '-'}</td>
          <td>${getFormaRepasse(e)}</td>
          <td>${e.numero_convenio || '-'}</td>
          <td style="max-width: 140px;">${e.objeto}</td>
          <td>${e.nome_recebedor || '-'}</td>
          <td>${e.cnpj_recebedor || '-'}</td>
          <td>${e.municipio || '-'}/${e.estado || '-'}</td>
          <td>${e.data_disponibilizacao ? formatDate(e.data_disponibilizacao) : '-'}</td>
          <td style="max-width: 100px;">${e.funcao_governo || e.grupo_natureza_despesa || '-'}</td>
          <td class="text-right">${formatCurrency(valorConc)}</td>
          <td class="text-right">${formatCurrency(valorContra)}</td>
          <td class="text-right">${formatCurrency(valorTot)}</td>
          <td class="text-right">${formatCurrency(Number(e.valor_repassado || 0))}</td>
          <td class="text-right">${formatCurrency(calcRendimentos(e).valorEmpenhado)}</td>
          <td class="text-right">${formatCurrency(Number(e.valor_liquidado || 0))}</td>
          <td class="text-right">${formatCurrency(Number(e.valor_pago || 0))}</td>
          <td class="text-right">${formatCurrency(valorExec)}</td>
          <td class="text-right">${percExec}</td>
          <td><span class="status status-${e.status}">${statusLabels[e.status] || e.status}</span></td>
        </tr>
      `;
      }).join('')}
    </tbody>
  </table>

  <div class="compliance">
    <strong>Conformidade Legal:</strong> Este relatório atende aos requisitos de transparência da 
    Recomendação MPC-MG nº 01/2025, ADPF 854/DF e Lei Complementar 210/2024.
  </div>

  <div class="footer">
    <p>${prefeitura?.nome ? `${prefeitura.nome} - ` : ''}Portal de Emendas Parlamentares - Sistema de Gestão e Transparência</p>
    <p>Em conformidade com a Recomendação MPC-MG nº 01/2025</p>
  </div>
</body>
</html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 500);
        toast.success('Relatório aberto para impressão/PDF');
      } else {
        toast.error('Popup bloqueado. Permita popups para exportar PDF.');
      }

      setIsOpen(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erro ao exportar relatório');
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={emendas.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Exporte os dados das emendas parlamentares em diferentes formatos.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <Button
            variant="outline"
            className="h-20 justify-start gap-4"
            onClick={handleExportXLSX}
            disabled={isExporting !== null}
          >
            {isExporting === 'xlsx' ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <Table2 className="h-8 w-8 text-emerald-600" />
            )}
            <div className="text-left">
              <p className="font-semibold">Excel (XLSX)</p>
              <p className="text-sm text-muted-foreground">
                Planilha editável para análise e prestação de contas
              </p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-20 justify-start gap-4"
            onClick={handleExportCSV}
            disabled={isExporting !== null}
          >
            {isExporting === 'csv' ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-8 w-8 text-green-600" />
            )}
            <div className="text-left">
              <p className="font-semibold">CSV</p>
              <p className="text-sm text-muted-foreground">
                Dados separados por vírgula para importação
              </p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-20 justify-start gap-4"
            onClick={handleExportPDF}
            disabled={isExporting !== null}
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <FileText className="h-8 w-8 text-red-600" />
            )}
            <div className="text-left">
              <p className="font-semibold">PDF / Impressão</p>
              <p className="text-sm text-muted-foreground">
                Relatório formatado para impressão
              </p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-20 justify-start gap-4"
            onClick={handleExportJSON}
            disabled={isExporting !== null}
          >
            {isExporting === 'json' ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <FileJson className="h-8 w-8 text-blue-600" />
            )}
            <div className="text-left">
              <p className="font-semibold">JSON</p>
              <p className="text-sm text-muted-foreground">
                Dados estruturados para integração
              </p>
            </div>
          </Button>
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
          <p>
            <strong>Conformidade:</strong> Os relatórios gerados atendem aos requisitos da 
            Recomendação MPC-MG nº 01/2025 para prestação de contas.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PublicExportDialog;