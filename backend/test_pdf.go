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

	fmt.Println("\nAll reports generated successfully!")
}
