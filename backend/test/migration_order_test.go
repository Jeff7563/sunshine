package test

import (
	"reflect"
	"strings"
	"testing"

	"sunshine/database"
	productsentities "sunshine/entities/products"
	sparepartsentities "sunshine/entities/spareparts"
	stockentities "sunshine/entities/stock"
)

func TestAllEntities_ParentTablesComeFirst(t *testing.T) {
	entities := database.AllMigrationEntities()
	indexByTable := map[string]int{}

	for i, entity := range entities {
		table := entityTableName(t, entity)
		if _, exists := indexByTable[table]; exists {
			t.Fatalf("duplicate entity table in migration list: %s", table)
		}
		indexByTable[table] = i
	}

	for _, pair := range requiredMigrationDependencies() {
		parent, child := pair[0], pair[1]
		parentIndex, parentExists := indexByTable[parent]
		childIndex, childExists := indexByTable[child]

		if !parentExists || !childExists {
			t.Fatalf("missing table in migration list: parent=%s(%v) child=%s(%v)", parent, parentExists, child, childExists)
		}

		if parentIndex > childIndex {
			t.Fatalf("invalid migration order: parent table %s(index=%d) must be before child table %s(index=%d)", parent, parentIndex, child, childIndex)
		}
	}
}

func assertFieldTagNotContains(t *testing.T, model interface{}, fieldName, forbidden string) {
	t.Helper()

	field, ok := reflect.TypeOf(model).FieldByName(fieldName)
	if !ok {
		t.Fatalf("field %s not found on %T", fieldName, model)
	}

	tag := string(field.Tag)
	if strings.Contains(tag, forbidden) {
		t.Fatalf("field %T.%s contains forbidden tag %q: %s", model, fieldName, forbidden, tag)
	}
}

func assertFieldTagContains(t *testing.T, model interface{}, fieldName, required string) {
	t.Helper()

	field, ok := reflect.TypeOf(model).FieldByName(fieldName)
	if !ok {
		t.Fatalf("field %s not found on %T", fieldName, model)
	}

	tag := string(field.Tag)
	if !strings.Contains(tag, required) {
		t.Fatalf("field %T.%s must contain tag %q: %s", model, fieldName, required, tag)
	}
}

func TestBranchRelations_DoNotUseReferencesBranchIDTag(t *testing.T) {
	assertFieldTagNotContains(t, stockentities.Warehouse{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.StockInbound{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.RepairJob{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferBranch{}, "FromBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferBranch{}, "ToBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferWarehouse{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferReceiving{}, "DispatchBranch", "references:BranchID")
	assertFieldTagNotContains(t, stockentities.TransferReceiving{}, "ReceivingBranch", "references:BranchID")

	assertFieldTagNotContains(t, sparepartsentities.PurchaseSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.TransferBranchSP{}, "FromBranch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.TransferBranchSP{}, "ToBranch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.CustomerReturnSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.InventoryAdjustSP{}, "Branch", "references:BranchID")
	assertFieldTagNotContains(t, sparepartsentities.PickingSP{}, "Branch", "references:BranchID")

	assertFieldTagNotContains(t, productsentities.ProductBranch{}, "Branch", "references:BranchID")
}

func TestBranchRelations_ExcludedFromMigration(t *testing.T) {
	assertFieldTagContains(t, stockentities.Warehouse{}, "Branch", "-:migration")
	assertFieldTagContains(t, stockentities.StockInbound{}, "Branch", "-:migration")
	assertFieldTagContains(t, stockentities.RepairJob{}, "Branch", "-:migration")
	assertFieldTagContains(t, stockentities.TransferBranch{}, "FromBranch", "-:migration")
	assertFieldTagContains(t, stockentities.TransferBranch{}, "ToBranch", "-:migration")
	assertFieldTagContains(t, stockentities.TransferWarehouse{}, "Branch", "-:migration")
	assertFieldTagContains(t, stockentities.TransferReceiving{}, "DispatchBranch", "-:migration")
	assertFieldTagContains(t, stockentities.TransferReceiving{}, "ReceivingBranch", "-:migration")

	assertFieldTagContains(t, sparepartsentities.PurchaseSP{}, "Branch", "-:migration")
	assertFieldTagContains(t, sparepartsentities.TransferBranchSP{}, "FromBranch", "-:migration")
	assertFieldTagContains(t, sparepartsentities.TransferBranchSP{}, "ToBranch", "-:migration")
	assertFieldTagContains(t, sparepartsentities.CustomerReturnSP{}, "Branch", "-:migration")
	assertFieldTagContains(t, sparepartsentities.InventoryAdjustSP{}, "Branch", "-:migration")
	assertFieldTagContains(t, sparepartsentities.PickingSP{}, "Branch", "-:migration")

	assertFieldTagContains(t, productsentities.ProductBranch{}, "Branch", "-:migration")
}
