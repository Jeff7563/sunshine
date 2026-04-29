package main

import (
	"fmt"
	pdftem "sunshine/services/pdf_template"
)

func main() {
	fmt.Println("Starting PDF generation with Playwright...")

	// Dead Stock Report
	pdftem.ExportDeadStockExample()

	// Stock In Report
	pdftem.ExportStockInExample()

	// Stock Card Report
	pdftem.ExportStockCardExample()

	// Report Sum PD
	pdftem.ExportReportSumPdExample()

	// Improve Product Balance Report
	pdftem.ExportImproveProductBalanceExample()

	// Product Transfer Report
	pdftem.ExportProductTransferExample()

	// Back Order Report
	pdftem.ExportBackOrderExample()

	// Supplier Return Report
	pdftem.ExportSupplierReturnExample()

	// Customer Return Report
	pdftem.ExportCustomerReturnExample()

	// Promotional Items Report
	pdftem.ExportPromotionalItemsExample()

	// Sales by Item Report
	pdftem.ExportSalesByItemExample()

	fmt.Println("\nAll reports generated successfully!")
}
